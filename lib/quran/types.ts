// Bentuk data dari API QuranEnc (https://quranenc.com/en/home/api).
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

/** Item mentah dari `GET /translations/list` QuranEnc. */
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
  /** Terjemahan Indonesia per-ayat dari QuranEnc. */
  teksIndonesia: string;
  footnotes: string;
}

export interface SuratDetailView extends SuratListItem {
  ayat: AyatView[];
}
