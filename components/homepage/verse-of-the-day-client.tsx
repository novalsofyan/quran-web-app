"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { dictionaries, type Locale } from "@/lib/i18n/dictionaries";
import { useClientLocale } from "@/lib/i18n/client";
import { readSettings } from "@/lib/settings";
import {
  parseQuranTextId,
  type QuranTextId,
} from "@/lib/quran/text-choice";
import {
  offlineMetaUrl,
  offlineTextUrl,
  offlineTranslationUrl,
  type OfflineMetaPayload,
} from "@/lib/offline/packs";
import { useOnline } from "@/lib/offline/client";
import { DEFAULT_TRANSLATION_BY_LOCALE } from "@/lib/i18n/dictionaries";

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
  initial: VerseOfTheDayInitial;
  initialLocale: Locale;
  fontClassNames: Record<QuranTextId, string>;
}) {
  const locale = useClientLocale(initialLocale);
  const strings = dictionaries[locale];
  const online = useOnline();
  const [offlineVerse, setOfflineVerse] = useState<VerseState>(initial);
  const verse = online ? initial : offlineVerse;

  useEffect(() => {
    if (online) return;
    let cancelled = false;
    void (async () => {
      try {
        const settings = readSettings();
        const textId = parseQuranTextId(settings.quranTextId);
        const translationKey =
          DEFAULT_TRANSLATION_BY_LOCALE[locale] ??
          DEFAULT_TRANSLATION_BY_LOCALE.en;
        const [metaRes, textRes, transRes] = await Promise.all([
          fetch(offlineMetaUrl()),
          fetch(offlineTextUrl(textId)),
          fetch(offlineTranslationUrl(translationKey)),
        ]);
        if (!metaRes.ok || !textRes.ok || !transRes.ok) return;
        const meta = (await metaRes.json()) as OfflineMetaPayload;
        const text = (await textRes.json()) as Record<string, string[]>;
        const trans = (await transRes.json()) as Array<Array<[string, string]>>;
        const counts = meta.surah.map((s) => s.jumlahAyatByText.uthmani);
        const total = counts.reduce((sum, n) => sum + n, 0);
        const position = positionByGlobalIndex(counts, todayGlobalIndex(total));
        if (cancelled || !position) return;
        const { nomorSurat, nomorAyat } = position;
        const arabicText = text[String(nomorSurat)]?.[nomorAyat - 1];
        const translation = trans[nomorSurat - 1]?.[nomorAyat - 1]?.[0];
        const namaLatin = meta.surah[nomorSurat - 1]?.namaLatin;
        if (!arabicText || !translation || !namaLatin) return;
        setOfflineVerse({ nomorSurat, nomorAyat, namaLatin, translation, arabicText, textId });
      } catch {
        // Paket belum lengkap: tetap tampilkan data awal dari server.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [online, locale]);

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
          {online ? (
            <Link
              href={`/quran-apps/${verse.nomorSurat}#ayat-${verse.nomorAyat}`}
              className="text-sm font-semibold text-green-700 transition-all duration-300 hover:-translate-x-0.5 hover:text-green-900 dark:text-green-300 dark:hover:text-green-100"
            >
              {strings.verseOfDayRead}
            </Link>
          ) : (
            <a
              href={`/quran-apps/${verse.nomorSurat}#ayat-${verse.nomorAyat}`}
              className="text-sm font-semibold text-green-700 transition-all duration-300 hover:-translate-x-0.5 hover:text-green-900 dark:text-green-300 dark:hover:text-green-100"
            >
              {strings.verseOfDayRead}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
