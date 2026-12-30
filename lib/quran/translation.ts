import {
  DEFAULT_TRANSLATION_BY_LOCALE,
  type Locale,
} from "@/lib/i18n/dictionaries";

// Konstanta & tipe bersama untuk pemilih terjemahan (aman di-import client).

export const TRANSLATION_COOKIE = "quran-translation";

/** Bahasa terjemahan yang didukung aplikasi (urutan fetch & validasi). */
export const SUPPORTED_LANGUAGES = [
  { isoCode: "en" },
  { isoCode: "id" },
  { isoCode: "ja" },
] as const;

/**
 * Label pill per bahasa antarmuka. Nama diri (perusahaan/penerjemah)
 * tetap seperti nama aslinya.
 */
export const TRANSLATION_LABELS_BY_LOCALE: Record<
  Locale,
  Record<string, string>
> = {
  en: {
    english_saheeh: "Saheeh International",
    english_rwwad: "Rowwad",
    english_hilali_khan: "Hilali-Khan",
    indonesian_affairs: "Kemenag RI",
    indonesian_sabiq: "Sabiq Company",
    indonesian_complex: "King Fahd Complex",
    japanese_saeedsato: "Saeed Sato",
  },
  id: {
    english_saheeh: "Saheeh International",
    english_rwwad: "Rowwad",
    english_hilali_khan: "Hilali-Khan",
    indonesian_affairs: "Kemenag RI",
    indonesian_sabiq: "Sabiq Company",
    indonesian_complex: "Kompleks King Fahd",
    japanese_saeedsato: "Saeed Sato",
  },
  ja: {
    english_saheeh: "Saheeh International",
    english_rwwad: "Rowwad",
    english_hilali_khan: "Hilali-Khan",
    indonesian_affairs: "Kemenag RI",
    indonesian_sabiq: "Sabiq Company",
    indonesian_complex: "キング・ファハド複合体",
    japanese_saeedsato: "Saeed Sato",
  },
};

export interface TranslationOption {
  key: string;
  title: string;
  languageIsoCode: string;
  direction: "ltr" | "rtl";
}

/**
 * Kunci terjemahan yang dipakai untuk bahasa UI aktif: pilihan pengguna bila
 * tersedia dalam daftar bahasa itu, lalu default bahasa, lalu opsi pertama.
 * Tanpa daftar (mis. cek cepat sebelum meta dimuat): pilihan pengguna atau
 * default bahasa.
 */
export function resolveTranslationKey(
  translations: TranslationOption[] | undefined,
  locale: Locale,
  preferredKey?: string,
): string {
  if (translations && translations.length > 0) {
    const inLocale = translations.filter(
      (translation) => translation.languageIsoCode === locale,
    );
    const pool = inLocale.length > 0 ? inLocale : translations;
    if (preferredKey && pool.some((item) => item.key === preferredKey)) {
      return preferredKey;
    }
    const fallback = DEFAULT_TRANSLATION_BY_LOCALE[locale];
    if (pool.some((item) => item.key === fallback)) return fallback;
    return pool[0].key;
  }
  return preferredKey || DEFAULT_TRANSLATION_BY_LOCALE[locale];
}
