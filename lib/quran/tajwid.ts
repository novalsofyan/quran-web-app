// Segmentasi tajwid per ayat (SERVER-ONLY: mengimpor data segmen hasil
// scripts/build-tajweed.mjs). Hanya segmen ayat yang diminta yang diteruskan
// ke tampilan sebagai potongan teks — seluruh data tidak dikirim ke browser.
// Status: ALPHA, belum ditashih, semua hukum belum diperiksa guru.
import segmentsJson from "./tajweed-segments.json";
import { TAJWID_LAWS, type TajwidColorIndex } from "./tajwid-colors";

type RawSegment = [number, number, TajwidColorIndex, number];
const SEGMENTS = segmentsJson as unknown as Record<string, RawSegment[]>;

export interface AyatTextSegment {
  text: string;
  /** null = teks biasa (hitam), selain itu hukum Kemenag aktif. */
  lawIndex: number | null;
}

/**
 * Potong teks ayat menjadi segmen polos/berwarna berdasarkan offset code
 * point. Gabungan segmen selalu persis sama dengan teks asli (tanpa spasi
 * tambahan) sehingga sambungan huruf Arab tidak putus.
 */
export function getAyatTajwidSegments(
  nomorSurat: number,
  nomorAyat: number,
  plainText: string,
): AyatTextSegment[] {
  const chars = [...plainText];
  const raw = SEGMENTS[`${nomorSurat}:${nomorAyat}`];
  if (!raw?.length) return [{ text: plainText, lawIndex: null }];

  const segments: AyatTextSegment[] = [];
  let cursor = 0;
  for (const [start, end, , lawIndex] of raw) {
    if (start > cursor) {
      segments.push({ text: chars.slice(cursor, start).join(""), lawIndex: null });
    }
    segments.push({ text: chars.slice(start, end).join(""), lawIndex });
    cursor = end;
  }
  if (cursor < chars.length) {
    segments.push({ text: chars.slice(cursor).join(""), lawIndex: null });
  }
  return segments.filter((s) => s.text.length > 0);
}

/** Indeks hukum aktif yang muncul pada satu ayat (untuk tombol lapor). */
export function getAyatTajwidLawIndexes(
  nomorSurat: number,
  nomorAyat: number,
): number[] {
  const raw = SEGMENTS[`${nomorSurat}:${nomorAyat}`] ?? [];
  return [...new Set(raw.map((seg) => seg[3]))];
}

export function getTajwidLaw(lawIndex: number) {
  return TAJWID_LAWS[lawIndex];
}
