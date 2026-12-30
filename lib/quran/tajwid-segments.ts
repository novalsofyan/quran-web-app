// Segmentasi tajwid murni (AMAN di-import Client Component): memotong teks
// ayat menurut segmen mentah [start, end, colorIndex, ...lawIndexes] yang
// berasal dari paket data tajwid. Dipakai server (lib/quran/tajwid.ts) dan
// render client offline (Reader) dari data yang sama — hasil selalu sama.

import type { TajwidColorIndex } from "./tajwid-colors";

export type RawTajwidSegment = [number, number, TajwidColorIndex, ...number[]];

export type RawTajwidSegmentsByAyat = Record<string, RawTajwidSegment[]>;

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
export function segmentAyatText(
  raw: RawTajwidSegment[] | undefined,
  plainText: string,
): AyatTextSegment[] {
  const chars = [...plainText];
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

/** Semua indeks hukum aktif yang muncul pada satu ayat. */
export function ayatTajwidLawIndexes(
  raw: RawTajwidSegment[] | undefined,
): number[] {
  const all = new Set<number>();
  for (const segment of raw ?? []) {
    for (const lawIndex of segment.slice(3)) all.add(lawIndex);
  }
  return [...all].sort((a, b) => a - b);
}
