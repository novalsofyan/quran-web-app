// Bentuk data dari API QuranEnc — layanan QuranEnc yang terdaftar di portal
// pengembang Islamic Content https://dev.islamiccontent.org/
// (docs asli: https://quranenc.com/en/home/api, machine-readable:
// https://quranenc.com/openapi.json).
// Semua angka dari API dikembalikan sebagai string.

export interface TranslationAya {
  id: string;
  sura: string;
  aya: string;
  arabic_text: string;
  translation: string;
  footnotes: string;
}

export interface SuraTranslationResponse {
  result: TranslationAya[];
}

/** Response `GET /translation/aya/{key}/{sura}/{aya}` (satu ayat). */
export interface AyaTranslationResponse {
  result: TranslationAya;
}

/** Item mentah dari `GET /translations/list` QuranEnc (via dev.islamiccontent.org). */
export interface TranslationListItem {
  key: string;
  title: string;
  direction: string;
  language_iso_code: string;
}

export interface TranslationListResponse {
  translations: TranslationListItem[];
}

/** Nama-nama sura yang dilokalisasi, keyed by nomor sura ("1"–"114"). */
export type SuraNames = Record<string, string>;

export interface SuratListItem {
  nomor: number;
  namaLatin: string;
  namaArab: string;
  jumlahAyat: number;
}

export interface AyatView {
  nomorAyat: number;
  /** Teks Uthmani dari Quran_text.csv, pasangan font Hafs_20. */
  teksArab: string;
  /** Terjemahan per-ayat dari QuranEnc (bahasa mengikuti terjemahan terpilih). */
  teksIndonesia: string;
  footnotes: string;
}

export interface SuratDetailView extends SuratListItem {
  ayat: AyatView[];
}
