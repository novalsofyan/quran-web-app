// Segmentasi tajwid per ayat (SERVER-ONLY: mengimpor data segmen hasil
// scripts/build-tajweed.mjs). Hanya segmen ayat yang diminta yang diteruskan
// ke tampilan sebagai potongan teks — seluruh data tidak dikirim ke browser
// kecuali sebagai paket offline yang diminta eksplisit pengguna.
// Status: ALPHA, belum ditashih, semua hukum belum diperiksa guru.
import segmentsJson from "./tajweed-segments.json";
import { TAJWID_LAWS } from "./tajwid-colors";
import {
  ayatTajwidLawIndexes,
  segmentAyatText,
  type AyatTextSegment,
  type RawTajwidSegmentsByAyat,
} from "./tajwid-segments";

export type { AyatTextSegment };

const SEGMENTS = segmentsJson as unknown as RawTajwidSegmentsByAyat;

/** Seluruh data segmen tajwid (untuk paket offline JSON). */
export function getAllTajwidSegments(): RawTajwidSegmentsByAyat {
  return SEGMENTS;
}

export function getAyatTajwidSegments(
  nomorSurat: number,
  nomorAyat: number,
  plainText: string,
): AyatTextSegment[] {
  return segmentAyatText(SEGMENTS[`${nomorSurat}:${nomorAyat}`], plainText);
}

/** Semua indeks hukum aktif yang muncul pada satu ayat (untuk tombol lapor). */
export function getAyatTajwidLawIndexes(
  nomorSurat: number,
  nomorAyat: number,
): number[] {
  return ayatTajwidLawIndexes(SEGMENTS[`${nomorSurat}:${nomorAyat}`]);
}

export function getTajwidLaw(lawIndex: number) {
  return TAJWID_LAWS[lawIndex];
}
