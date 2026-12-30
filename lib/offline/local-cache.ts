// Cache memori untuk JSON paket offline yang sudah di-parse.
// Data teks/terjemahan/tajwid/meta cukup besar: fetch + JSON.parse
// dilakukan sekali per sesi lalu dipakai ulang saat pindah surat/juz
// (termasuk saat offline). Aman di-import Client Component.

import type { QuranTextId } from "@/lib/quran/text-choice";
import type { RawTajwidSegmentsByAyat } from "@/lib/quran/tajwid-segments";
import {
  OFFLINE_PACKS_EVENT,
  offlineMetaUrl,
  offlineTajwidUrl,
  offlineTextUrl,
  offlineTranslationUrl,
  type OfflineMetaPayload,
} from "./packs";

export type OfflineTextPayload = Record<string, string[]>;
export type OfflineTranslationPayload = Array<Array<[string, string]>>;

export interface OfflineAyatData {
  text: OfflineTextPayload;
  translation: OfflineTranslationPayload;
  tajwid: RawTajwidSegmentsByAyat | null;
}

const jsonCache = new Map<string, unknown>();
const pendingCache = new Map<string, Promise<unknown>>();
let invalidationBound = false;

/** Hapus semua hasil parse di memori (dipanggil saat paket berubah). */
export function clearOfflineJsonCache(): void {
  jsonCache.clear();
  pendingCache.clear();
}

function bindInvalidation(): void {
  if (invalidationBound || typeof window === "undefined") return;
  invalidationBound = true;
  // Unduhan/penghapusan paket mengubah isi cache paket: buang hasil
  // parse lama agar surat/juz berikutnya membaca data terbaru.
  window.addEventListener(OFFLINE_PACKS_EVENT, clearOfflineJsonCache);
}

/** Hasil parse yang sudah ada di memori (synchronous), bila tersedia. */
export function peekOfflineJson<T>(url: string): T | undefined {
  return jsonCache.get(url) as T | undefined;
}

/** Ambil JSON paket offline; hasil parse disimpan di memori per URL. */
export function loadOfflineJson<T>(url: string): Promise<T> {
  bindInvalidation();
  const cached = jsonCache.get(url);
  if (cached !== undefined) return Promise.resolve(cached as T);
  const pending = pendingCache.get(url);
  if (pending) return pending as Promise<T>;

  const promise = (async () => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
    const data = (await res.json()) as T;
    jsonCache.set(url, data);
    return data;
  })();
  pendingCache.set(url, promise);
  const cleanup = () => {
    if (pendingCache.get(url) === promise) pendingCache.delete(url);
  };
  promise.then(cleanup, cleanup);
  return promise;
}

export function getCachedOfflineMeta(): OfflineMetaPayload | undefined {
  return peekOfflineJson<OfflineMetaPayload>(offlineMetaUrl());
}

export function loadOfflineMeta(): Promise<OfflineMetaPayload> {
  return loadOfflineJson<OfflineMetaPayload>(offlineMetaUrl());
}

export function loadOfflineText(textId: QuranTextId): Promise<OfflineTextPayload> {
  return loadOfflineJson<OfflineTextPayload>(offlineTextUrl(textId));
}

export function loadOfflineTranslation(
  translationKey: string,
): Promise<OfflineTranslationPayload> {
  return loadOfflineJson<OfflineTranslationPayload>(
    offlineTranslationUrl(translationKey),
  );
}

export function loadOfflineTajwid(): Promise<RawTajwidSegmentsByAyat> {
  return loadOfflineJson<RawTajwidSegmentsByAyat>(offlineTajwidUrl());
}

/** Data ayat siap pakai dari memori (tanpa fetch) bila semua sudah ada. */
export function peekOfflineAyatData(
  textId: QuranTextId,
  translationKey: string,
  tajwidOn: boolean,
): OfflineAyatData | undefined {
  const text = peekOfflineJson<OfflineTextPayload>(offlineTextUrl(textId));
  const translation = peekOfflineJson<OfflineTranslationPayload>(
    offlineTranslationUrl(translationKey),
  );
  if (!text || !translation) return undefined;
  const tajwid = tajwidOn
    ? (peekOfflineJson<RawTajwidSegmentsByAyat>(offlineTajwidUrl()) ?? null)
    : null;
  if (tajwidOn && !tajwid) return undefined;
  return { text, translation, tajwid };
}

/** Muat teks + terjemahan (+ tajwid bila aktif) sekaligus. */
export async function loadOfflineAyatData(
  textId: QuranTextId,
  translationKey: string,
  tajwidOn: boolean,
): Promise<OfflineAyatData> {
  const [text, translation, tajwid] = await Promise.all([
    loadOfflineText(textId),
    loadOfflineTranslation(translationKey),
    tajwidOn ? loadOfflineTajwid() : Promise.resolve(null),
  ]);
  return { text, translation, tajwid };
}
