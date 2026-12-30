"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import AppLink from "@/components/ui/app-link";
import {
  clearLastRead,
  formatRelativeTime,
  LAST_READ_EVENT,
  readLastRead,
  type LastRead,
} from "@/lib/quran/last-read";
import { readSettings, subscribeSettings } from "@/lib/settings";
import { parseQuranTextId } from "@/lib/quran/text-choice";
import {
  getLastReadHref,
  parseReadingMode,
} from "@/lib/quran/reading-mode";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/client";

function getReadingModeSnapshot() {
  return parseReadingMode(readSettings().readingMode);
}

function getTextIdSnapshot() {
  return parseQuranTextId(readSettings().quranTextId);
}

/**
 * Kartu "Terakhir Dibaca" dari localStorage. Render pertama selalu kosong
 * (sama di server & client), data dibaca setelah mount.
 */
export default function LastReadCard() {
  const [lastRead, setLastRead] = useState<LastRead | null>(null);
  const locale = useLocale();
  const strings = dictionaries[locale];
  const readingMode = useSyncExternalStore(
    subscribeSettings,
    getReadingModeSnapshot,
    () => "surah" as const,
  );
  const textId = useSyncExternalStore(
    subscribeSettings,
    getTextIdSnapshot,
    () => "uthmani" as const,
  );

  useEffect(() => {
    const sync = () => setLastRead(readLastRead());
    sync();
    window.addEventListener(LAST_READ_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(LAST_READ_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  if (!lastRead) return null;

  // Bila mode baca pengguna adalah Juz, "Lanjut baca" membuka halaman juz
  // yang memuat ayat terakhir dibaca (id ayat di halaman juz:
  // `ayat-{surat}-{ayat}`). Mode Surah memakai tautan surah seperti dulu.
  const continueHref = getLastReadHref(lastRead, readingMode, textId);

  return (
    <section
      aria-label={strings.lastReadTitle}
      className="animate-fade-up mx-auto mt-6 w-full max-w-6xl px-4 sm:px-6"
    >
      <div className="flex flex-col gap-4 rounded-3xl bg-green-900 p-6 text-white shadow-lg sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <p className="text-xs font-semibold tracking-widest text-green-300 uppercase">
            {strings.lastReadTitle} · {formatRelativeTime(lastRead.updatedAt, locale)}
          </p>
          <p className="mt-2 text-xl font-bold sm:text-2xl">
            {lastRead.namaLatin} <span className="font-medium text-green-200">— {strings.lastReadAyat(lastRead.nomorAyat)}</span>
          </p>
          <p className="mt-1 text-sm text-green-200">
            {strings.lastReadSurah(lastRead.nomorSurat)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <AppLink href={continueHref} className="btn-secondary">
            {strings.lastReadContinue}
          </AppLink>
          <button
            type="button"
            onClick={clearLastRead}
            aria-label={locale === "ja" ? "最後に読んだ箇所を削除" : locale === "en" ? "Clear last read" : "Hapus last read"}
            className="flex h-10 w-10 items-center justify-center rounded-full text-green-200 transition-all duration-300 hover:bg-white/10 hover:text-white"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-4 w-4" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
