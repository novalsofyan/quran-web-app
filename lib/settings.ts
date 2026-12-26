// Pengaturan pengguna disimpan lokal di browser (localStorage).
// Aman di-import Client Component; semua akses window dibungkus try/catch.

import type { Locale } from "./i18n/dictionaries";

export interface Settings {
  /** Skala ukuran font aplikasi, mis. 1 = 100%, 1.25 = 125%. */
  fontScale?: number;
  translationKey?: string;
  /** Bahasa antarmuka aplikasi. */
  locale?: Locale;
}

const STORAGE_KEY = "quran-web:settings";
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
