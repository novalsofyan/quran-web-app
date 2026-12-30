// Paket offline PWA: konstanta, tipe, dan helper murni/safe untuk
// di-import Client Component (tanpa data teks besar). Data JSON paketnya
// sendiri diunduh dari endpoint /api/offline/* lalu disimpan di Cache
// Storage oleh komponen unduhan (components/settings/offline-packs.tsx).
// Versi paket = versi aplikasi; sinkronkan dengan `version` di package.json.

import type { QuranTextId } from "@/lib/quran/text-choice";
import { QURAN_TEXT_IDS } from "@/lib/quran/text-choice";
import type { TranslationOption } from "@/lib/quran/translation";

export const APP_VERSION = "1.2.4";

export const OFFLINE_PACKS_STORAGE_KEY = "quran-web:offline-packs";
export const OFFLINE_PACKS_EVENT = "quran-web:offline-packs-changed";
export const OFFLINE_MANIFEST_STORAGE_KEY = "quran-web:offline-manifest";
export const OFFLINE_MANIFEST_EVENT = "quran-web:offline-manifest-updated";

/** Header penanda permintaan unduhan paket: service worker melewatkannya
 *  ke jaringan apa adanya (tidak melayani cache paket lama, tidak
 *  menulis cache shell) agar staging selalu berisi versi terbaru. */
export const PACK_DOWNLOAD_HEADER = "x-quran-pack-download";

export type OfflinePackKind = "base" | "text" | "translation";

export interface OfflineManifestPack {
  id: string;
  kind: OfflinePackKind;
  textId?: QuranTextId;
  translationKey?: string;
  languageIsoCode?: string;
  title?: string;
  /** Perkiraan ukuran JSON (byte). `null` untuk paket dasar (halaman &
   *  aset JS/CSS/font), yang ukuran pastinya diketahui setelah diunduh. */
  bytes: number | null;
  /** Hash isi paket data (teks/terjemahan): versi paket data adalah
   *  hash ini, bukan versi aplikasi — hanya paket yang isinya berubah
   *  yang ditandai usang. Tidak ada untuk paket dasar. */
  hash?: string;
}

export interface OfflineManifest {
  version: string;
  packs: OfflineManifestPack[];
}

export interface OfflineSurahMeta {
  nomor: number;
  namaLatin: string;
  namaArab: string;
  jumlahAyatByText: Record<QuranTextId, number>;
}

export interface OfflineMetaPayload {
  surah: OfflineSurahMeta[];
  translations: TranslationOption[];
}

/** Catatan satu paket yang sudah terpasang di perangkat. */
export interface OfflinePackRecord {
  version: string;
  bytes: number;
  downloadedAt: string;
  /** Khusus paket dasar: teks Arab yang ikut terbundel saat diunduh. */
  textId?: QuranTextId;
  /** Khusus paket dasar: terjemahan yang ikut terbundel saat diunduh. */
  translationKey?: string;
  /** Paket teks/terjemahan ini tercatat dari bundel paket dasar (data
   *  fisiknya berada di cache paket dasar), bukan unduhan tersendiri. */
  viaBase?: boolean;
}

export interface OfflinePacksState {
  packs: Record<string, OfflinePackRecord>;
}

export function textPackId(textId: QuranTextId): string {
  return `text:${textId}`;
}

export function translationPackId(translationKey: string): string {
  return `translation:${translationKey}`;
}

export const BASE_PACK_ID = "base";

function cacheSlug(packId: string): string {
  return packId.replace(/[^a-zA-Z0-9]+/g, "-");
}

/** Nama cache final satu paket untuk satu versi aplikasi. */
export function packCacheName(packId: string, version: string): string {
  return `quran-pack-${cacheSlug(packId)}-${version}`;
}

/** Nama cache staging: diisi saat unduh, baru dipromosikan ke cache
 *  final setelah unduhan lengkap; cache lama dihapus setelah itu. */
export function packStagingCacheName(packId: string, version: string): string {
  return `quran-pack-${cacheSlug(packId)}-staging-${version}`;
}

/** Awalan nama cache final/staging milik satu paket (semua versi). */
export function packCachePrefix(packId: string): string {
  return `quran-pack-${cacheSlug(packId)}-`;
}

/** Bandingkan dua versi "x.y.z" secara numerik per segmen. */
export function compareVersions(a: string, b: string): number {
  const pa = a.split(".").map((n) => Number.parseInt(n, 10) || 0);
  const pb = b.split(".").map((n) => Number.parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

/**
 * Paket usang bila versi tercatat berbeda dari manifest: paket data
 * dibandingkan berbasis hash isi (`packHash`), paket dasar berbasis
 * versi aplikasi. Catatan lama (versi aplikasi pada paket data) selalu
 * dianggap usang karena tidak akan sama dengan hash.
 */
export function isPackOutdated(
  record: OfflinePackRecord | undefined,
  options: { manifestVersion: string; packHash?: string | null },
): boolean {
  if (record === undefined) return false;
  if (options.packHash) return record.version !== options.packHash;
  return compareVersions(record.version, options.manifestVersion) < 0;
}

/** Apakah teks & terjemahan aktif sudah tersedia di paket offline
 *  (termasuk yang ikut terbundel di paket dasar). */
export function hasActiveOfflinePair(
  state: OfflinePacksState,
  textId: QuranTextId,
  translationKey: string,
): boolean {
  return (
    getAvailableTextIds(state).has(textId) &&
    getAvailableTranslationKeys(state).has(translationKey)
  );
}

/** Ada versi aplikasi yang lebih baru di manifest dibanding APP_VERSION
 *  yang sedang berjalan di halaman ini. */
export function isAppUpdateAvailable(
  manifest: OfflineManifest | null | undefined,
): boolean {
  if (!manifest?.version) return false;
  return compareVersions(manifest.version, APP_VERSION) > 0;
}

/** Daftar paket terpasang yang isinya sudah berbeda dari manifest. */
export function getOutdatedPackIds(
  manifest: OfflineManifest | null | undefined,
  state: OfflinePacksState,
): string[] {
  if (!manifest) return [];
  return manifest.packs
    .filter((pack) =>
      isPackOutdated(state.packs[pack.id], {
        manifestVersion: manifest.version,
        packHash: pack.hash,
      }),
    )
    .map((pack) => pack.id);
}

export function hasOutdatedOfflinePacks(
  manifest: OfflineManifest | null | undefined,
  state: OfflinePacksState,
): boolean {
  return getOutdatedPackIds(manifest, state).length > 0;
}

/**
 * Hash isi deterministik (FNV-1a 64-bit dua seed) atas byte JSON paket
 * data. Dipakai sebagai "versi" paket data di manifest & catatan lokal
 * agar hanya paket yang isinya berubah yang ditandai usang. Murni —
 * aman di client & server, hasil sama untuk isi yang sama.
 */
export function fnv1aHash(bytes: Uint8Array): string {
  const run = (seed: number): string => {
    let hash = seed >>> 0;
    for (let i = 0; i < bytes.length; i++) {
      hash ^= bytes[i];
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash.toString(16).padStart(8, "0");
  };
  return run(0x811c9dc5) + run(0x811c9dc5 ^ 0x9e3779b9);
}

export function hashJson(value: unknown): string {
  return fnv1aHash(new TextEncoder().encode(JSON.stringify(value)));
}

/** Teks Arab yang tersedia offline: paket teksnya sendiri, atau yang
 *  terbundel di paket dasar (teks aktif saat paket dasar diunduh). */
export function getAvailableTextIds(state: OfflinePacksState): Set<QuranTextId> {
  const available = new Set<QuranTextId>();
  for (const textId of QURAN_TEXT_IDS) {
    if (state.packs[textPackId(textId)]) available.add(textId);
  }
  const base = state.packs[BASE_PACK_ID];
  if (base?.textId) available.add(base.textId);
  return available;
}

/** Terjemahan yang tersedia offline (logika sama dengan teks Arab). */
export function getAvailableTranslationKeys(
  state: OfflinePacksState,
): Set<string> {
  const available = new Set<string>();
  for (const [id, record] of Object.entries(state.packs)) {
    if (id.startsWith("translation:")) available.add(id.slice("translation:".length));
    if (id === BASE_PACK_ID && record.translationKey) {
      available.add(record.translationKey);
    }
  }
  return available;
}

export function emptyOfflinePacksState(): OfflinePacksState {
  return { packs: {} };
}

export function readOfflinePacksState(): OfflinePacksState {
  try {
    const raw = window.localStorage.getItem(OFFLINE_PACKS_STORAGE_KEY);
    if (!raw) return emptyOfflinePacksState();
    const parsed = JSON.parse(raw) as Partial<OfflinePacksState>;
    if (
      parsed &&
      typeof parsed === "object" &&
      parsed.packs &&
      typeof parsed.packs === "object"
    ) {
      return { packs: parsed.packs as Record<string, OfflinePackRecord> };
    }
    return emptyOfflinePacksState();
  } catch {
    return emptyOfflinePacksState();
  }
}

export function writeOfflinePacksState(state: OfflinePacksState): void {
  try {
    window.localStorage.setItem(OFFLINE_PACKS_STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new Event(OFFLINE_PACKS_EVENT));
  } catch {
    // localStorage penuh/tidak tersedia: abaikan (pola lib/settings.ts).
  }
}

export function recordPackInstalled(
  packId: string,
  record: OfflinePackRecord,
): OfflinePacksState {
  const next: OfflinePacksState = {
    packs: { ...readOfflinePacksState().packs, [packId]: record },
  };
  writeOfflinePacksState(next);
  return next;
}

export function removePackRecord(packId: string): OfflinePacksState {
  const packs = { ...readOfflinePacksState().packs };
  delete packs[packId];
  const next: OfflinePacksState = { packs };
  writeOfflinePacksState(next);
  return next;
}

/** Manifest terakhir yang berhasil diambil (untuk panel saat offline). */
export function readLastManifest(): OfflineManifest | null {
  try {
    const raw = window.localStorage.getItem(OFFLINE_MANIFEST_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as OfflineManifest;
    return parsed && typeof parsed === "object" && Array.isArray(parsed.packs)
      ? parsed
      : null;
  } catch {
    return null;
  }
}

export function saveLastManifest(manifest: OfflineManifest): void {
  try {
    window.localStorage.setItem(
      OFFLINE_MANIFEST_STORAGE_KEY,
      JSON.stringify(manifest),
    );
    window.dispatchEvent(new Event(OFFLINE_MANIFEST_EVENT));
  } catch {
    // abaikan
  }
}

// --- URL endpoint JSON paket -------------------------------------------

export function offlineManifestUrl(): string {
  return "/api/offline/manifest";
}

export function offlineMetaUrl(): string {
  return "/api/offline/meta";
}

export function offlineTextUrl(textId: QuranTextId): string {
  return `/api/offline/text/${textId}`;
}

export function offlineTranslationUrl(translationKey: string): string {
  return `/api/offline/translation/${encodeURIComponent(translationKey)}`;
}

export function offlineTajwidUrl(): string {
  return "/api/offline/tajwid";
}

/** URL per paket (untuk sentinel pemeriksaan cache & unduhan). */
export function packSentinelUrl(packId: string): string {
  if (packId === BASE_PACK_ID) return offlineMetaUrl();
  if (packId.startsWith("text:")) {
    return offlineTextUrl(packId.slice("text:".length) as QuranTextId);
  }
  if (packId.startsWith("translation:")) {
    return offlineTranslationUrl(packId.slice("translation:".length));
  }
  return offlineMetaUrl();
}

/** Halaman HTML paket dasar: halaman statis aplikasi (termasuk /offline
 *  sebagai shell netral). Surat/juz tidak diunduh sebagai dokumen per
 *  rute; saat paket aktif tersedia, PwaLocalShell merender surat/juz dari
 *  JSON lokal berdasarkan URL, dan navigasi antar rute berjalan
 *  client-side. Dengan begitu tidak ada shell surat/juz lain yang bisa
 *  tampil keliru. */
export const BASE_PAGE_URLS: string[] = [
  "/",
  "/quran-apps",
  "/about",
  "/settings",
  "/bookmarks",
  "/changelog",
  "/shalat",
  "/privacy",
  "/terms",
  "/offline",
  "/manifest.webmanifest",
  "/favicon.ico",
  "/img/quran-logo.svg",
  "/img/apple-touch-icon.png",
  "/img/web-app-manifest-192x192.png",
  "/img/web-app-manifest-512x512.png",
];

/** Ambil URL aset internal (`/_next/…`, `/img/…`) dari HTML halaman.
 *  File font (`/_next/static/media/*.woff2`) hanya muncul di payload
 *  flight HTML, bukan sebagai href — ikut dipanen dari teks mana pun. */
export function extractAssetUrls(html: string): string[] {
  const found = new Set<string>();
  const pattern = /(?:src|href)="(\/(?:_next|img|fonts?)[^"#?]+(?:\?[^"#]*)?)"/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(html)) !== null) {
    found.add(match[1]);
  }
  const mediaPattern = /(\/_next\/static\/media\/[^"'\\\s]+)/g;
  while ((match = mediaPattern.exec(html)) !== null) {
    found.add(match[1]);
  }
  return [...found];
}

/** Ambil URL font/aset dari CSS (`url(/_next/…)`, `url("…")`, dst.). */
export function extractCssAssetUrls(css: string): string[] {
  const found = new Set<string>();
  const pattern = /url\(["']?(\/_next\/[^)"']+)["']?\)/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(css)) !== null) {
    found.add(match[1]);
  }
  return [...found];
}

/** Format ukuran byte yang ringkas & terlokalisasi (untuk panel paket). */
export function formatBytes(bytes: number, locale: string): string {
  const format = (value: number, unit: string) =>
    `${new Intl.NumberFormat(locale, { maximumFractionDigits: value >= 100 ? 0 : 1 }).format(value)} ${unit}`;
  if (bytes < 1024) return format(bytes, "B");
  if (bytes < 1024 * 1024) return format(bytes / 1024, "KB");
  return format(bytes / (1024 * 1024), "MB");
}
