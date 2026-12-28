// Segmentasi tajwid per ayat (SERVER-ONLY: mengimpor data segmen hasil
// scripts/build-tajweed.mjs). Hanya segmen ayat yang diminta yang diteruskan
// ke tampilan sebagai potongan teks — seluruh data tidak dikirim ke browser.
// Status: ALPHA, belum ditashih, semua hukum belum diperiksa guru.
import segmentsJson from "./tajweed-segments.json";
import { TAJWID_LAWS, type TajwidColorIndex } from "./tajwid-colors";

// Format segmen: [start, end, colorIndex, ...lawIndexes (semua hukum yang
// aktif pada rentang ini; bisa lebih dari satu)].
type RawSegment = [number, number, TajwidColorIndex, ...number[]];
const SEGMENTS = segmentsJson as unknown as Record<string, RawSegment[]>;

export interface AyatTextSegment {
  text: string;
  /** null = teks biasa (hitam), selain itu kelompok warna Kemenag. */
  color: TajwidColorIndex | null;
  /** Semua hukum aktif pada segmen ini (kosong untuk teks biasa). */
  lawIndexes: number[];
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
  if (!raw?.length)
    return [{ text: plainText, color: null, lawIndexes: [] }];

  const segments: AyatTextSegment[] = [];
  let cursor = 0;
  for (const segment of raw) {
    const [start, end, color, ...lawIndexes] = segment;
    if (start > cursor) {
      segments.push({
        text: chars.slice(cursor, start).join(""),
        color: null,
        lawIndexes: [],
      });
    }
    segments.push({
      text: chars.slice(start, end).join(""),
      color,
      lawIndexes,
    });
    cursor = end;
  }
  if (cursor < chars.length) {
    segments.push({
      text: chars.slice(cursor).join(""),
      color: null,
      lawIndexes: [],
    });
  }
  return segments.filter((s) => s.text.length > 0);
}

/** Semua indeks hukum aktif yang muncul pada satu ayat (untuk tombol lapor). */
export function getAyatTajwidLawIndexes(
  nomorSurat: number,
  nomorAyat: number,
): number[] {
  const raw = SEGMENTS[`${nomorSurat}:${nomorAyat}`] ?? [];
  const all = new Set<number>();
  for (const segment of raw) {
    for (const lawIndex of segment.slice(3)) all.add(lawIndex);
  }
  return [...all].sort((a, b) => a - b);
}

export function getTajwidLaw(lawIndex: number) {
  return TAJWID_LAWS[lawIndex];
}
