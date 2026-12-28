// Export/import semua data pengguna (pengaturan, bookmark, terakhir dibaca,
// dan lokasi tersimpan) dalam satu file `.ldquran` (JSON ber-format). Aman
// di-import Client Component; semua akses window/localStorage dibungkus try/catch.

import {
  readSettings,
  SETTINGS_EVENT,
  SETTINGS_STORAGE_KEY,
  type Settings,
} from "./settings";
import {
  LAST_READ_EVENT,
  LAST_READ_STORAGE_KEY,
  readLastRead,
  type LastRead,
} from "./quran/last-read";
import {
  BOOKMARKS_EVENT,
  BOOKMARKS_STORAGE_KEY,
  readBookmarks,
  type AyatBookmark,
} from "./quran/bookmarks";
import {
  isLocale,
  LOCALE_COOKIE,
} from "./i18n/dictionaries";
import { TRANSLATION_COOKIE } from "./quran/translation";
import { QURAN_TEXT_COOKIE } from "./quran/text-choice";
import {
  TAJWID_COOKIE,
  TAJWID_COOKIE_ON,
} from "./quran/tajwid-feature";
import {
  isReadingMode,
  READING_MODE_COOKIE,
} from "./quran/reading-mode";
import {
  clearSavedLocation,
  readSavedLocation,
  writeSavedLocation,
  type SavedLocation,
} from "./shalat/location-storage";

export const BACKUP_FORMAT = "ldquran";
export const BACKUP_VERSION = 1;
export const BACKUP_EXTENSION = ".ldquran";
export const BACKUP_MIME = "application/json";

export interface LdQuranBackup {
  format: typeof BACKUP_FORMAT;
  version: number;
  app: "quran-web-app";
  exportedAt: string;
  data: {
    settings: Settings;
    bookmarks: AyatBookmark[];
    lastRead: LastRead | null;
    /** Lokasi kota pilihan / hasil GPS; null bila tidak ada. */
    location: SavedLocation | null;
  };
}

export type BackupParseResult =
  | { ok: true; backup: LdQuranBackup }
  | { ok: false; reason: "invalid" | "version" };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isValidSettings(value: unknown): value is Settings {
  if (!isRecord(value)) return false;
  if (value.fontScale !== undefined && !isFiniteNumber(value.fontScale)) {
    return false;
  }
  if (
    value.ayatFontScale !== undefined &&
    !isFiniteNumber(value.ayatFontScale)
  ) {
    return false;
  }
  if (value.translationKey !== undefined && typeof value.translationKey !== "string") {
    return false;
  }
  if (
    value.locale !== undefined &&
    (typeof value.locale !== "string" || !isLocale(value.locale))
  ) {
    return false;
  }
  if (
    value.theme !== undefined &&
    value.theme !== "system" &&
    value.theme !== "light" &&
    value.theme !== "dark"
  ) {
    return false;
  }
  if (
    value.bookmarkGroupSort !== undefined &&
    value.bookmarkGroupSort !== "name" &&
    value.bookmarkGroupSort !== "number"
  ) {
    return false;
  }
  if (
    value.quranTextId !== undefined &&
    value.quranTextId !== "uthmani" &&
    value.quranTextId !== "msi" &&
    value.quranTextId !== "indopak"
  ) {
    return false;
  }
  if (
    value.tajwidColors !== undefined &&
    typeof value.tajwidColors !== "boolean"
  ) {
    return false;
  }
  if (
    value.tajwidWarningAccepted !== undefined &&
    typeof value.tajwidWarningAccepted !== "boolean"
  ) {
    return false;
  }
  if (
    value.readingMode !== undefined &&
    value.readingMode !== "surah" &&
    value.readingMode !== "juz"
  ) {
    return false;
  }
  return true;
}

function isValidBookmark(value: unknown): value is AyatBookmark {
  if (!isRecord(value)) return false;
  return (
    isFiniteNumber(value.nomorSurat) &&
    typeof value.namaLatin === "string" &&
    isFiniteNumber(value.nomorAyat) &&
    (value.teksIndonesia === undefined ||
      typeof value.teksIndonesia === "string") &&
    isFiniteNumber(value.addedAt)
  );
}

function isValidLastRead(value: unknown): value is LastRead {
  if (!isRecord(value)) return false;
  return (
    isFiniteNumber(value.nomorSurat) &&
    typeof value.namaLatin === "string" &&
    isFiniteNumber(value.nomorAyat) &&
    isFiniteNumber(value.updatedAt)
  );
}

function isValidSavedLocation(value: unknown): value is SavedLocation {
  if (!isRecord(value)) return false;
  return (
    isFiniteNumber(value.lat) &&
    value.lat >= -90 &&
    value.lat <= 90 &&
    isFiniteNumber(value.lng) &&
    value.lng >= -180 &&
    value.lng <= 180 &&
    typeof value.city === "string" &&
    typeof value.country === "string" &&
    (value.countryCode === undefined ||
      typeof value.countryCode === "string") &&
    (value.locality === undefined || typeof value.locality === "string") &&
    (value.subdivision === undefined ||
      typeof value.subdivision === "string") &&
    (value.source === "manual" || value.source === "gps")
  );
}

/** Susun objek backup dari localStorage saat ini. */
export function createBackup(): LdQuranBackup {
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    app: "quran-web-app",
    exportedAt: new Date().toISOString(),
    data: {
      settings: readSettings(),
      bookmarks: readBookmarks(),
      lastRead: readLastRead(),
      location: readSavedLocation(),
    },
  };
}

/** Nama file saran: `quran-web-backup-YYYY-MM-DD.ldquran`. */
export function backupFileName(date: Date = new Date()): string {
  const iso = date.toISOString().slice(0, 10);
  return `quran-web-backup-${iso}${BACKUP_EXTENSION}`;
}

export function serializeBackup(backup: LdQuranBackup): string {
  return JSON.stringify(backup, null, 2);
}

/** Validasi isi file .ldquran sebelum diterapkan. */
export function parseBackup(raw: string): BackupParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, reason: "invalid" };
  }
  if (!isRecord(parsed)) return { ok: false, reason: "invalid" };
  if (parsed.format !== BACKUP_FORMAT) {
    return { ok: false, reason: "invalid" };
  }
  if (
    typeof parsed.version !== "number" ||
    !Number.isInteger(parsed.version) ||
    parsed.version < 1
  ) {
    return { ok: false, reason: "invalid" };
  }
  if (parsed.version > BACKUP_VERSION) {
    return { ok: false, reason: "version" };
  }
  if (!isRecord(parsed.data)) return { ok: false, reason: "invalid" };

  const data = parsed.data;
  const settings = data.settings === undefined ? {} : data.settings;
  if (!isValidSettings(settings)) return { ok: false, reason: "invalid" };

  const bookmarks = data.bookmarks === undefined ? [] : data.bookmarks;
  if (!Array.isArray(bookmarks) || !bookmarks.every(isValidBookmark)) {
    return { ok: false, reason: "invalid" };
  }

  const lastRead = data.lastRead === undefined ? null : data.lastRead;
  if (lastRead !== null && !isValidLastRead(lastRead)) {
    return { ok: false, reason: "invalid" };
  }

  // Kompatibel dengan backup lama yang belum punya field location.
  const location = data.location === undefined ? null : data.location;
  if (location !== null && !isValidSavedLocation(location)) {
    return { ok: false, reason: "invalid" };
  }

  return {
    ok: true,
    backup: {
      format: BACKUP_FORMAT,
      version: parsed.version,
      app: "quran-web-app",
      exportedAt:
        typeof parsed.exportedAt === "string"
          ? parsed.exportedAt
          : new Date().toISOString(),
      data: {
        settings: settings as Settings,
        bookmarks: bookmarks as AyatBookmark[],
        lastRead: lastRead as LastRead | null,
        location: location as SavedLocation | null,
      },
    },
  };
}

function tulisCookie(nama: string, nilai: string): void {
  document.cookie = `${nama}=${encodeURIComponent(nilai)}; path=/; max-age=31536000; samesite=lax`;
}

/**
 * Terapkan backup ke perangkat ini (mengganti data lokal yang ada),
 * memicu event agar UI langsung sinkron, dan mencerminkan locale/terjemahan
 * ke cookie untuk SSR.
 */
export function applyBackup(backup: LdQuranBackup): void {
  try {
    const { settings, bookmarks, lastRead, location } = backup.data;
    window.localStorage.setItem(
      SETTINGS_STORAGE_KEY,
      JSON.stringify(settings),
    );
    window.localStorage.setItem(
      BOOKMARKS_STORAGE_KEY,
      JSON.stringify(bookmarks),
    );
    if (lastRead) {
      window.localStorage.setItem(
        LAST_READ_STORAGE_KEY,
        JSON.stringify(lastRead),
      );
    } else {
      window.localStorage.removeItem(LAST_READ_STORAGE_KEY);
    }
    if (location) {
      writeSavedLocation(location);
    } else {
      clearSavedLocation();
    }

    if (isLocale(settings.locale)) {
      tulisCookie(LOCALE_COOKIE, settings.locale);
    }
    if (typeof settings.translationKey === "string" && settings.translationKey) {
      tulisCookie(TRANSLATION_COOKIE, settings.translationKey);
    }
    if (
      settings.quranTextId === "uthmani" ||
      settings.quranTextId === "msi" ||
      settings.quranTextId === "indopak"
    ) {
      tulisCookie(QURAN_TEXT_COOKIE, settings.quranTextId);
    }
    if (settings.tajwidColors && settings.tajwidWarningAccepted) {
      tulisCookie(TAJWID_COOKIE, TAJWID_COOKIE_ON);
    } else {
      document.cookie = `${TAJWID_COOKIE}=; path=/; max-age=0; samesite=lax`;
    }
    if (isReadingMode(settings.readingMode)) {
      tulisCookie(READING_MODE_COOKIE, settings.readingMode);
    } else {
      document.cookie = `${READING_MODE_COOKIE}=; path=/; max-age=0; samesite=lax`;
    }

    window.dispatchEvent(new Event(SETTINGS_EVENT));
    window.dispatchEvent(new Event(BOOKMARKS_EVENT));
    window.dispatchEvent(new Event(LAST_READ_EVENT));
  } catch {
    // localStorage penuh/tidak tersedia: abaikan.
  }
}
