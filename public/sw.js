const CACHE_NAME = "quran-app-v6";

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

// Network-first: utamakan versi terbaru dari jaringan, jatuh ke cache
// saat offline. Navigasi yang belum pernah dikunjungi jatuh ke /offline.
async function networkFirst(request) {
  try {
    return await cacheOkResponse(request, await fetch(request));
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;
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
          .filter((cacheName) => cacheName !== CACHE_NAME)
          .map((cacheName) => caches.delete(cacheName)),
      );
    })(),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== "GET") return;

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
