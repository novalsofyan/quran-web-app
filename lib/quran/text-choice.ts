// Pilihan jenis teks mushaf (aman di-import Client Component: hanya tipe,
// konstanta cookie, dan validator — data teks besar ada di quran-text.ts
// yang server-only).

import type { QuranTextKind } from "./juz";

export const QURAN_TEXT_COOKIE = "quran-text";

export type QuranTextId = "uthmani" | "msi" | "indopak";

export const QURAN_TEXT_IDS: QuranTextId[] = ["uthmani", "msi", "indopak"];

/**
 * Default untuk semua bahasa UI saat ini: Utsmani Madinah. MSI direncanakan
 * menjadi default bahasa Indonesia HANYA setelah disetujui pemilik aplikasi
 * (gerbang Fase 4) — jangan ubah tanpa persetujuan itu.
 */
export const DEFAULT_QURAN_TEXT_ID: QuranTextId = "uthmani";

export function isQuranTextId(value: string | undefined): value is QuranTextId {
  return value === "uthmani" || value === "msi" || value === "indopak";
}

/**
 * Jenis batas juz yang dipakai untuk teks ini. Murni & aman untuk Client
 * Component (tidak mengimpor data teks besar — pakai ini, bukan quran-text.ts).
 */
export function juzKindForText(textId: QuranTextId): QuranTextKind {
  return textId === "uthmani" ? "madinah" : textId;
}

export function parseQuranTextId(
  value: string | undefined,
): QuranTextId {
  return isQuranTextId(value) ? value : DEFAULT_QURAN_TEXT_ID;
}
