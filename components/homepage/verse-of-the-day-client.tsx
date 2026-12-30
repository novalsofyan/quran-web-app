"use client";

import { useEffect, useState } from "react";
import AppLink from "@/components/ui/app-link";
import { dictionaries, type Locale } from "@/lib/i18n/dictionaries";
import { useClientLocale } from "@/lib/i18n/client";
import { readSettings } from "@/lib/settings";
import {
  parseQuranTextId,
  type QuranTextId,
} from "@/lib/quran/text-choice";
import { useOnline } from "@/lib/offline/client";
import { usePwaLocalMode } from "@/components/pwa/pwa-local-context";
import {
  loadOfflineMeta,
  loadOfflineText,
  loadOfflineTranslation,
} from "@/lib/offline/local-cache";
import { resolveTranslationKey } from "@/lib/quran/translation";

export interface VerseOfTheDayInitial {
  nomorSurat: number;
  nomorAyat: number;
  namaLatin: string;
  translation: string;
  arabicText: string;
  textId: QuranTextId;
}

interface VerseState {
  nomorSurat: number;
  nomorAyat: number;
  namaLatin: string;
  translation: string;
  arabicText: string;
  textId: QuranTextId;
}

/** Indeks global ayat hari ini (sama dengan komponen server). */
function todayGlobalIndex(totalAyat: number): number {
  const daysSinceEpoch = Math.floor(Date.now() / 86_400_000);
  return (daysSinceEpoch * 7919) % totalAyat;
}

function positionByGlobalIndex(
  counts: number[],
  index: number,
): { nomorSurat: number; nomorAyat: number } | null {
  let remaining = index;
  for (let i = 0; i < counts.length; i++) {
    if (remaining < counts[i]) return { nomorSurat: i + 1, nomorAyat: remaining + 1 };
    remaining -= counts[i];
  }
  return null;
}

/**
 * "Ayat Hari Ini" versi client: online memakai data server, offline
 * menghitung ayat yang sama dari tanggal + paket meta/teks/terjemahan
 * yang terunduh, mengikuti bahasa pengguna aktif.
 */
export default function VerseOfTheDayClient({
  initial,
  initialLocale,
  fontClassNames,
}: {
  initial: VerseOfTheDayInitial | null;
  initialLocale: Locale;
  fontClassNames: Record<QuranTextId, string>;
}) {
  const locale = useClientLocale(initialLocale);
  const strings = dictionaries[locale];
  const online = useOnline();
  const localMode = usePwaLocalMode();
  const useLocal = localMode || !online;
  const [localVerse, setLocalVerse] = useState<VerseState | null>(initial);
  const verse = useLocal ? localVerse : initial;

  useEffect(() => {
    if (!useLocal) return;
    let cancelled = false;
    void (async () => {
      try {
        const settings = readSettings();
        const textId = parseQuranTextId(settings.quranTextId);
        const meta = await loadOfflineMeta();
        const translationKey = resolveTranslationKey(
          meta.translations,
          locale,
          settings.translationKey,
        );
        const [text, trans] = await Promise.all([
          loadOfflineText(textId),
          loadOfflineTranslation(translationKey),
        ]);
        const counts = meta.surah.map((s) => s.jumlahAyatByText[textId]);
        const total = counts.reduce((sum, n) => sum + n, 0);
        const position = positionByGlobalIndex(counts, todayGlobalIndex(total));
        if (cancelled || !position) return;
        const { nomorSurat, nomorAyat } = position;
        const arabicText = text[String(nomorSurat)]?.[nomorAyat - 1];
        const translation = trans[nomorSurat - 1]?.[nomorAyat - 1]?.[0];
        const namaLatin = meta.surah[nomorSurat - 1]?.namaLatin;
        if (!arabicText || !translation || !namaLatin) return;
        setLocalVerse({ nomorSurat, nomorAyat, namaLatin, translation, arabicText, textId });
      } catch {
        // Paket belum lengkap: tetap tampilkan data awal bila ada.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [useLocal, locale]);

  if (!verse) {
    return (
      <section
        aria-label={strings.verseOfDayTitle}
        aria-busy="true"
        className="animate-fade-up mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6"
      >
        <div className="animate-pulse rounded-3xl border border-green-900/10 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-neutral-900">
          <div className="h-3 w-28 rounded-full bg-green-200 dark:bg-neutral-800" />
          <div className="mt-4 h-8 w-3/4 rounded-full bg-green-100 dark:bg-neutral-800" />
          <div className="mt-4 h-4 w-full rounded-full bg-green-100 dark:bg-neutral-800" />
          <div className="mt-2 h-4 w-2/3 rounded-full bg-green-100 dark:bg-neutral-800" />
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label={strings.verseOfDayTitle}
      className="animate-fade-up mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6"
    >
      <div className="rounded-3xl border border-green-900/10 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-neutral-900">
        <p className="text-xs font-semibold tracking-widest text-green-700 uppercase dark:text-green-400">
          {strings.verseOfDayTitle}
        </p>
        <p
          className={`${fontClassNames[verse.textId]} ayat-text-sm mt-4 text-right leading-[2.1] text-green-950 antialiased dark:text-green-50`}
          dir="rtl"
          lang="ar"
        >
          {verse.arabicText}
        </p>
        <p className="mt-4 leading-relaxed text-neutral-700 dark:text-neutral-200">
          {verse.translation}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-semibold text-green-900 dark:text-green-200">
            QS. {verse.namaLatin} ({verse.nomorSurat}): {verse.nomorAyat}
          </span>
          <AppLink
            href={`/quran-apps/${verse.nomorSurat}#ayat-${verse.nomorAyat}`}
            className="text-sm font-semibold text-green-700 transition-all duration-300 hover:-translate-x-0.5 hover:text-green-900 dark:text-green-300 dark:hover:text-green-100"
          >
            {strings.verseOfDayRead}
          </AppLink>
        </div>
      </div>
    </section>
  );
}
