// Preferensi mode baca di halaman "Baca Qur'an" (/quran-apps): tab Surah
// atau tab Juz. Default tetap "surah" dan TIDAK ditulis ke storage/cookie
// sampai pengguna memilih tab sendiri. Aman di-import Client Component.

import { getJuzIndex } from "./juz";
import { juzKindForText, type QuranTextId } from "./text-choice";

export const READING_MODE_COOKIE = "quran-read-mode";

export type ReadingMode = "surah" | "juz";

export const DEFAULT_READING_MODE: ReadingMode = "surah";

export function isReadingMode(value: string | undefined): value is ReadingMode {
  return value === "surah" || value === "juz";
}

export function parseReadingMode(value: string | undefined): ReadingMode {
  return isReadingMode(value) ? value : DEFAULT_READING_MODE;
}

/**
 * Tautan "Lanjut baca" (kartu Terakhir Dibaca). Mode Juz membuka halaman
 * juz yang memuat posisi terakhir (id ayat halaman juz: `ayat-{surat}-{ayat}`),
 * mode Surah membuka halaman surah seperti sebelumnya.
 */
export function getLastReadHref(
  pos: { nomorSurat: number; nomorAyat: number },
  readingMode: ReadingMode,
  textId: QuranTextId,
): string {
  if (readingMode === "juz") {
    const juz = getJuzIndex(
      juzKindForText(textId),
      pos.nomorSurat,
      pos.nomorAyat,
    );
    return `/quran-apps/juz/${juz}#ayat-${pos.nomorSurat}-${pos.nomorAyat}`;
  }
  return `/quran-apps/${pos.nomorSurat}#ayat-${pos.nomorAyat}`;
}
