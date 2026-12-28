// Batas awal 30 juz per jenis teks mushaf. Data dibuat TERPISAH per jenis
// teks (jangan menebak/menyalin tanpa verifikasi): Madinah terverifikasi
// 2026-12-29 terhadap verse_mapping api.quran.com untuk 30 juz (semua cocok
// dengan daftar pemilik). IndoPak memakai 7 perbedaan yang diketahui dari
// Madinah (juz 4, 7, 11, 14, 20, 21, 23) — diverifikasi ulang di Fase 4 ke
// sumber QUL. Batas MSI diisi & diverifikasi di Fase 4.

export type QuranTextKind = "madinah" | "msi" | "indopak";

export interface JuzBoundary {
  nomorSurat: number;
  nomorAyat: number;
}

const MADINAH: JuzBoundary[] = [
  { nomorSurat: 1, nomorAyat: 1 },
  { nomorSurat: 2, nomorAyat: 142 },
  { nomorSurat: 2, nomorAyat: 253 },
  { nomorSurat: 3, nomorAyat: 93 },
  { nomorSurat: 4, nomorAyat: 24 },
  { nomorSurat: 4, nomorAyat: 148 },
  { nomorSurat: 5, nomorAyat: 82 },
  { nomorSurat: 6, nomorAyat: 111 },
  { nomorSurat: 7, nomorAyat: 88 },
  { nomorSurat: 8, nomorAyat: 41 },
  { nomorSurat: 9, nomorAyat: 93 },
  { nomorSurat: 11, nomorAyat: 6 },
  { nomorSurat: 12, nomorAyat: 53 },
  { nomorSurat: 15, nomorAyat: 1 },
  { nomorSurat: 17, nomorAyat: 1 },
  { nomorSurat: 18, nomorAyat: 75 },
  { nomorSurat: 21, nomorAyat: 1 },
  { nomorSurat: 23, nomorAyat: 1 },
  { nomorSurat: 25, nomorAyat: 21 },
  { nomorSurat: 27, nomorAyat: 56 },
  { nomorSurat: 29, nomorAyat: 46 },
  { nomorSurat: 33, nomorAyat: 31 },
  { nomorSurat: 36, nomorAyat: 28 },
  { nomorSurat: 39, nomorAyat: 32 },
  { nomorSurat: 41, nomorAyat: 47 },
  { nomorSurat: 46, nomorAyat: 1 },
  { nomorSurat: 51, nomorAyat: 31 },
  { nomorSurat: 58, nomorAyat: 1 },
  { nomorSurat: 67, nomorAyat: 1 },
  { nomorSurat: 78, nomorAyat: 1 },
];

/** IndoPak: sama dengan Madinah kecuali 7 juz berikut (indeks 0-based). */
const INDOPAK_OVERRIDES: Record<number, JuzBoundary> = {
  3: { nomorSurat: 3, nomorAyat: 92 }, // juz 4
  6: { nomorSurat: 5, nomorAyat: 83 }, // juz 7
  10: { nomorSurat: 9, nomorAyat: 94 }, // juz 11
  13: { nomorSurat: 15, nomorAyat: 2 }, // juz 14
  19: { nomorSurat: 27, nomorAyat: 60 }, // juz 20
  20: { nomorSurat: 29, nomorAyat: 45 }, // juz 21
  22: { nomorSurat: 36, nomorAyat: 22 }, // juz 23
};

const INDOPAK: JuzBoundary[] = MADINAH.map(
  (boundary, i) => INDOPAK_OVERRIDES[i] ?? boundary,
);

/**
 * MSI: batas dari field `juz` per ayat API resmi Qur'an Kemenag (LPMQ),
 * diambil `scripts/fetch-msi.mjs` 2026-12-29 — berbeda dari Madinah pada
 * juz 4, 7, 11, 14, 20, 21, 23 (sama dengan daftar IndoPak di bawah).
 * CATATAN: belum dicek satu per satu ke halaman mushaf cetak MSI.
 */
const MSI: JuzBoundary[] = INDOPAK;

export const JUZ_BOUNDARIES: Partial<Record<QuranTextKind, JuzBoundary[]>> = {
  madinah: MADINAH,
  indopak: INDOPAK,
  msi: MSI,
};

export function getJuzBoundaries(kind: QuranTextKind): JuzBoundary[] {
  const boundaries = JUZ_BOUNDARIES[kind];
  if (!boundaries) {
    throw new Error(`Batas juz untuk jenis teks ${kind} belum tersedia`);
  }
  return boundaries;
}

export interface JuzSegment {
  nomorSurat: number;
  fromAyat: number;
  toAyat: number;
}

function comparePos(
  aSurah: number,
  aAyat: number,
  bSurah: number,
  bAyat: number,
): number {
  return aSurah - bSurah || aAyat - bAyat;
}

/**
 * Segmen ayat satu juz sebagai rentang per surah, dari batas awal juz ini
 * sampai sebelum batas awal juz berikutnya (juz 30 berakhir di 114:6).
 * `jumlahAyat` disuntikkan (dari jenis teks terpilih) agar fungsi ini murni.
 */
export function getJuzSegments(
  kind: QuranTextKind,
  juz: number,
  jumlahAyat: (nomorSurat: number) => number,
): JuzSegment[] {
  const boundaries = getJuzBoundaries(kind);
  const start = boundaries[juz - 1];
  if (!start) return [];
  const next = boundaries[juz] ?? { nomorSurat: 115, nomorAyat: 1 };

  const segments: JuzSegment[] = [];
  for (let surah = start.nomorSurat; surah <= Math.min(next.nomorSurat, 114); surah++) {
    const from = surah === start.nomorSurat ? start.nomorAyat : 1;
    const to =
      surah === next.nomorSurat ? next.nomorAyat - 1 : jumlahAyat(surah);
    if (to >= from) segments.push({ nomorSurat: surah, fromAyat: from, toAyat: to });
  }
  return segments;
}

/** Nomor juz (1–30) yang memuat posisi surah:ayat untuk jenis teks ini. */
export function getJuzIndex(kind: QuranTextKind, nomorSurat: number, nomorAyat: number): number {
  const boundaries = getJuzBoundaries(kind);
  let juz = 1;
  for (let i = 0; i < boundaries.length; i++) {
    const b = boundaries[i];
    if (comparePos(nomorSurat, nomorAyat, b.nomorSurat, b.nomorAyat) >= 0) {
      juz = i + 1;
    }
  }
  return juz;
}

export function countJuzAyat(segments: JuzSegment[]): number {
  return segments.reduce((sum, s) => sum + (s.toAyat - s.fromAyat + 1), 0);
}
