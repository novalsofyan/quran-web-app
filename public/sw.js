const CACHE_NAME = "quran-app-v7";

// Cache paket offline (diunduh eksplisit pengguna dari /settings di mode
// PWA): nama `quran-pack-<paket>-<versi>` dan staging
// `quran-pack-<paket>-staging-<versi>`. Cache ini TIDAK PERNAH dihapus
// saat service worker ter-update/ter-activate di sini — cache lama satu
// paket hanya dihapus client setelah unduhan versi barunya lengkap
// (lihat lib/offline/packs.ts & components/settings/offline-packs.tsx).
const PACK_CACHE_PREFIX = "quran-pack-";

// App shell yang di-precache saat install agar aplikasi bisa dibuka
// offline sejak pertama kali dipasang. Halaman surat yang pernah
// dikunjungi ditambahkan runtime oleh handler fetch di bawah.
const URLS_TO_CACHE = [
  "/",
  "/offline",
  "/about",
  "/settings",
  "/bookmarks",
  "/changelog",
  "/shalat",
  "/privacy",
  "/terms",
  "/manifest.webmanifest",
  "/favicon.ico",
  "/img/quran-logo.svg",
  "/img/apple-touch-icon.png",
  "/img/web-app-manifest-192x192.png",
  "/img/web-app-manifest-512x512.png",
];

async function cacheOkResponse(request, response) {
  if (response.status === 200) {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(request, response.clone());
  }
  return response;
}

// Urutan versi cache paket dari terbaru (untuk menyajikan JSON paket).
function comparePackCacheNames(a, b) {
  const versionOf = (name) => {
    const match = name.match(/-(\d+)\.(\d+)\.(\d+)$/);
    return match ? match.slice(1).map(Number) : [0, 0, 0];
  };
  const va = versionOf(a);
  const vb = versionOf(b);
  for (let i = 0; i < 3; i++) {
    if (vb[i] !== va[i]) return vb[i] - va[i];
  }
  return b.length - a.length;
}

/**
 * Cache-first khusus JSON paket offline (`/api/offline/*`): cari di semua
 * cache paket final (versi terbaru dulu; cache staging tidak dipakai
 * karena isinya belum lengkap). Tidak ada di cache -> jaringan, tanpa
 * menulis cache apa pun (penulisan hanya oleh kode unduh paket).
 */
async function packCacheFirst(request) {
  const keys = (await caches.keys())
    .filter(
      (name) =>
        name.startsWith(PACK_CACHE_PREFIX) && !name.includes("-staging-"),
    )
    .sort(comparePackCacheNames);
  for (const name of keys) {
    const cache = await caches.open(name);
    const hit = await cache.match(request, { ignoreSearch: true });
    if (hit) return hit;
  }
  try {
    return await fetch(request);
  } catch {
    return new Response(
      JSON.stringify({ error: "offline package not downloaded" }),
      { status: 503, headers: { "Content-Type": "application/json" } },
    );
  }
}

// Cache-first untuk aset statis berversi hash (`/_next/static/*`):
// isinya tidak pernah berubah untuk URL yang sama, jadi salinan cache
// mana pun (shell/paket dasar) aman dipakai tanpa jaringan.
async function cacheFirstStatic(request) {
  const cached = await caches.match(request, { ignoreSearch: true });
  if (cached) return cached;
  const response = await fetch(request);
  if (response.status === 200) {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(request, response.clone());
  }
  return response;
}

// Network-first: utamakan versi terbaru dari jaringan, jatuh ke cache
// (shell maupun paket dasar) saat offline. Navigasi yang belum pernah
// dikunjungi jatuh ke /offline.
async function networkFirst(request) {
  try {
    return await cacheOkResponse(request, await fetch(request));
  } catch {
    const cached = await caches.match(request, { ignoreSearch: true });
    if (cached) return cached;
    // Shell surat/juz paket dasar dipakai ulang untuk surat/juz lain:
    // Reader menurunkan nomor dari URL & merender dari JSON paket.
    const { pathname } = new URL(request.url);
    if (/^\/quran-apps\/\d+$/.test(pathname)) {
      const shell = await caches.match("/quran-apps/1");
      if (shell) return shell;
    }
    if (/^\/quran-apps\/juz\/\d+$/.test(pathname)) {
      const shell = await caches.match("/quran-apps/juz/1");
      if (shell) return shell;
    }
    if (request.mode === "navigate") {
      return caches.match("/offline");
    }
    return undefined;
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(URLS_TO_CACHE);
    })(),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames
          .filter(
            (cacheName) =>
              cacheName.startsWith("quran-app-") && cacheName !== CACHE_NAME,
          )
          .map((cacheName) => caches.delete(cacheName)),
      );
    })(),
  );
  self.clients.claim();
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== "GET") return;

  // Permintaan unduhan paket dari panel /settings: teruskan ke jaringan
  // apa adanya agar client mengisi cache staging sendiri dengan versi
  // terbaru (bukan cache paket lama & bukan cache shell).
  if (request.headers.has("x-quran-pack-download")) {
    event.respondWith(fetch(request));
    return;
  }

  // Manifest paket: network-first agar info versi/hash terbaru cepat
  // terdeteksi (panel memeriksa ulang saat app dibuka & kembali online).
  if (
    url.origin === self.location.origin &&
    url.pathname === "/api/offline/manifest"
  ) {
    event.respondWith(networkFirst(request));
    return;
  }

  // JSON paket offline: cache-first dari cache paket.
  if (
    url.origin === self.location.origin &&
    url.pathname.startsWith("/api/offline/")
  ) {
    event.respondWith(packCacheFirst(request));
    return;
  }

  // Aset statis berversi hash: cache-first dari cache mana pun.
  if (
    url.origin === self.location.origin &&
    url.pathname.startsWith("/_next/static/")
  ) {
    event.respondWith(cacheFirstStatic(request));
    return;
  }

  // Host fetch browser (bila ada) tetap quranenc.com: dev.islamiccontent.org
  // hanya portal dokumentasi layanan QuranEnc itu, bukan host API (lihat AGENTS.md).
  const isExternalApi =
    url.hostname === "quranenc.com" &&
    url.pathname.startsWith("/api/v1/translation/");
  const isInternalPage =
    url.origin === self.location.origin && !url.pathname.startsWith("/api/");

  if (isExternalApi || isInternalPage) {
    event.respondWith(networkFirst(request));
  }
});
