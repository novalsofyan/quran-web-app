// Last read disimpan lokal di browser (localStorage), bukan di server.

import type { Locale } from "@/lib/i18n/dictionaries";

export interface LastRead {
  nomorSurat: number;
  namaLatin: string;
  nomorAyat: number;
  updatedAt: number;
}

export const LAST_READ_STORAGE_KEY = "quran-web:last-read";
const STORAGE_KEY = LAST_READ_STORAGE_KEY;
export const LAST_READ_EVENT = "quran:last-read-changed";

export function readLastRead(): LastRead | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LastRead>;
    if (
      typeof parsed.nomorSurat !== "number" ||
      typeof parsed.namaLatin !== "string" ||
      typeof parsed.nomorAyat !== "number" ||
      typeof parsed.updatedAt !== "number"
    ) {
      return null;
    }
    return parsed as LastRead;
  } catch {
    return null;
  }
}

export function saveLastRead(lastRead: Omit<LastRead, "updatedAt">): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...lastRead, updatedAt: Date.now() }),
    );
    window.dispatchEvent(new Event(LAST_READ_EVENT));
  } catch {
    // localStorage penuh/tidak tersedia: abaikan, fitur tetap jalan tanpa persist.
  }
}

export function clearLastRead(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event(LAST_READ_EVENT));
  } catch {
    // abaikan
  }
}

export function formatRelativeTime(
  timestamp: number,
  locale: Locale = "en",
): string {
  const diffMs = Date.now() - timestamp;
  const minutes = Math.floor(diffMs / 60_000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (locale === "ja") {
    if (minutes < 1) return "たった今";
    if (minutes < 60) return `${minutes}分前`;
    if (hours < 24) return `${hours}時間前`;
    if (days < 30) return `${days}日前`;
    return new Date(timestamp).toLocaleDateString("ja-JP", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }
  if (locale === "id") {
    if (minutes < 1) return "baru saja";
    if (minutes < 60) return `${minutes} menit lalu`;
    if (hours < 24) return `${hours} jam lalu`;
    if (days < 30) return `${days} hari lalu`;
    return new Date(timestamp).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 30) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
