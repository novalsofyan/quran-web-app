// Pengaturan pengguna disimpan lokal di browser (localStorage).
// Aman di-import Client Component; semua akses window dibungkus try/catch.

import type { Locale } from "./i18n/dictionaries";
import type { QuranTextId } from "./quran/text-choice";
import type { ReadingMode } from "./quran/reading-mode";

export interface Settings {
  /**
   * Skala ukuran font teks website keseluruhan (diterapkan ke root/rem),
   * mis. 1 = 100%, 1.25 = 125%. Kunci lama dipertahankan sebagai skala UI
   * agar pengaturan pengguna existing tidak berubah maknanya.
   */
  fontScale?: number;
  /**
   * Skala ukuran font ayat Qur'an saja (variabel CSS --ayat-font-scale,
   * default 1). Sengaja TIDAK fallback ke fontScale lama: skala lama sudah
   * menjadi skala UI, fallback akan menggandakan ukuran ayat pengguna lama.
   */
  ayatFontScale?: number;
  translationKey?: string;
  /** Bahasa antarmuka aplikasi. */
  locale?: Locale;
  /** Tema tampilan: ikuti perangkat (default), terang, atau gelap. */
  theme?: "system" | "light" | "dark";
  /** Urutan kelompok surah di halaman bookmark. */
  bookmarkGroupSort?: BookmarkGroupSort;
  /** Jenis teks mushaf: uthmani (Madina), msi, atau indopak. */
  quranTextId?: QuranTextId;
  /** Tab terakhir dipilih di /quran-apps: "surah" (default) atau "juz". */
  readingMode?: ReadingMode;
  /** Tajwid warna ALPHA menyala (default mati). */
  tajwidColors?: boolean;
  /** Pengguna sudah menyetujui peringatan ALPHA di /settings. */
  tajwidWarningAccepted?: boolean;
}

export type BookmarkGroupSort = "name" | "number";

export const SETTINGS_STORAGE_KEY = "quran-web:settings";
const STORAGE_KEY = SETTINGS_STORAGE_KEY;
export const SETTINGS_EVENT = "quran-web:settings-changed";

export function readSettings(): Settings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Settings;
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export function writeSettings(patch: Settings): void {
  try {
    const next = { ...readSettings(), ...patch };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(SETTINGS_EVENT));
  } catch {
    // localStorage penuh/tidak tersedia: abaikan.
  }
}

/** Subscribe untuk `useSyncExternalStore` (event sesi ini + tab lain). */
export function subscribeSettings(onChange: () => void): () => void {
  window.addEventListener(SETTINGS_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(SETTINGS_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}
