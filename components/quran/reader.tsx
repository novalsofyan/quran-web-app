"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { dictionaries, DEFAULT_TRANSLATION_BY_LOCALE, type Locale } from "@/lib/i18n/dictionaries";
import { useClientLocale } from "@/lib/i18n/client";
import { readSettings, subscribeSettings } from "@/lib/settings";
import {
  juzKindForText,
  parseQuranTextId,
  type QuranTextId,
} from "@/lib/quran/text-choice";
import {
  TRANSLATION_LABELS_BY_LOCALE,
  type TranslationOption,
} from "@/lib/quran/translation";
import {
  countJuzAyat,
  getJuzSegments,
  type JuzSegment,
} from "@/lib/quran/juz";
import { TAJWID_LAWS } from "@/lib/quran/tajwid-colors";
import { getTajwidLawContent, TAJWID_LAW_CONTENT } from "@/lib/quran/tajwid-content";
import {
  ayatTajwidLawIndexes,
  segmentAyatText,
  type RawTajwidSegmentsByAyat,
} from "@/lib/quran/tajwid-segments";
import { isTajwidActive } from "@/lib/quran/tajwid-feature";
import {
  offlineTajwidUrl,
  offlineTextUrl,
  offlineTranslationUrl,
  type OfflineSurahMeta,
} from "@/lib/offline/packs";
import { useOnline } from "@/lib/offline/client";
import AyatCard from "./ayat-card";
import AyatActions from "./ayat-actions";
import TajwidLegend from "./tajwid-legend";
import TajwidAyatText from "./tajwid-ayat-text";
import JumpToAyat from "./jump-to-ayat";
import LastReadTracker from "./last-read-tracker";
import JuzJumpToAyat from "./juz-jump-to-ayat";

interface ReaderProps {
  mode: "surah" | "juz";
  nomorSurat?: number;
  juz?: number;
  ranges: JuzSegment[];
  meta: OfflineSurahMeta[];
  translations: TranslationOption[];
  initialLocale: Locale;
  fonts: Record<QuranTextId, string>;
  /** Ayat hasil render server (dipakai saat online). */
  serverAyat: ReactNode;
}

function getTextIdSnapshot(): QuranTextId {
  return parseQuranTextId(readSettings().quranTextId);
}
function getTextIdServerSnapshot(): QuranTextId {
  return parseQuranTextId(undefined);
}
function getTranslationKeySnapshot(): string {
  return readSettings().translationKey ?? "";
}
function getTajwidOnSnapshot(): boolean {
  return readSettings().tajwidColors ?? false;
}
function getTajwidAcceptedSnapshot(): boolean {
  return readSettings().tajwidWarningAccepted ?? false;
}
const EMPTY_STRING = "";
function getTranslationKeyServerSnapshot(): string {
  return EMPTY_STRING;
}

/** Tautan baca: Link client saat online, anchor biasa saat offline agar
 *  navigasi selalu berupa muat dokumen dari cache service worker. */
function ReaderLink({
  href,
  offline,
  className,
  children,
  ariaLabel,
}: {
  href: string;
  offline: boolean;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
}) {
  if (offline) {
    return (
      <a href={href} className={className} aria-label={ariaLabel}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} aria-label={ariaLabel}>
      {children}
    </Link>
  );
}

type OfflineAyatData = {
  text: Record<string, string[]>;
  translation: Array<Array<[string, string]>>;
  tajwid: RawTajwidSegmentsByAyat | null;
};

/** Isi ayat yang dirender penuh di client dari JSON paket offline. */
function OfflineAyatBody({
  ranges,
  juzMode,
  meta,
  translations,
  locale,
  textId,
  settingTranslationKey,
  tajwidSettingOn,
  tajwidAccepted,
  fonts,
}: {
  ranges: JuzSegment[];
  juzMode: boolean;
  meta: OfflineSurahMeta[];
  translations: TranslationOption[];
  locale: Locale;
  textId: QuranTextId;
  settingTranslationKey: string;
  tajwidSettingOn: boolean;
  tajwidAccepted: boolean;
  fonts: Record<QuranTextId, string>;
}) {
  const strings = dictionaries[locale];
  const inLocale = translations.filter(
    (translation) => translation.languageIsoCode === locale,
  );
  const selected =
    inLocale.find((translation) => translation.key === settingTranslationKey) ??
    inLocale.find(
      (translation) =>
        translation.key === DEFAULT_TRANSLATION_BY_LOCALE[locale],
    ) ??
    inLocale[0] ??
    translations[0];

  const tajwidOn = isTajwidActive({
    settingOn: tajwidSettingOn,
    warningAccepted: tajwidAccepted,
    textId,
  });
  const tajwidUnavailableNote =
    !tajwidOn && tajwidSettingOn && tajwidAccepted && textId !== "uthmani";

  const selectedKey = selected?.key ?? "";
  const loadKey = `${textId}|${selectedKey}|${tajwidOn ? "tajwid" : ""}`;
  const [cache, setCache] = useState<{
    key: string;
    data: OfflineAyatData | "missing";
  } | null>(null);
  // Hasil untuk kunci muatan saat ini; selain itu tampilkan loading
  // (diturunkan dari render, tanpa setState sinkron di effect).
  const data: OfflineAyatData | "missing" | "loading" =
    !selectedKey
      ? "missing"
      : cache && cache.key === loadKey
        ? cache.data
        : "loading";

  useEffect(() => {
    if (!selectedKey) return;
    let cancelled = false;
    void (async () => {
      try {
        const requests: Promise<Response>[] = [
          fetch(offlineTextUrl(textId)),
          fetch(offlineTranslationUrl(selectedKey)),
        ];
        if (tajwidOn) requests.push(fetch(offlineTajwidUrl()));
        const responses = await Promise.all(requests);
        if (responses.some((res) => !res.ok)) {
          if (!cancelled) setCache({ key: loadKey, data: "missing" });
          return;
        }
        const [textRes, transRes, tajwidRes] = responses;
        const payload: OfflineAyatData = {
          text: (await textRes.json()) as Record<string, string[]>,
          translation: (await transRes.json()) as Array<
            Array<[string, string]>
          >,
          tajwid: tajwidRes
            ? ((await tajwidRes.json()) as RawTajwidSegmentsByAyat)
            : null,
        };
        if (!cancelled) setCache({ key: loadKey, data: payload });
      } catch {
        if (!cancelled) setCache({ key: loadKey, data: "missing" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadKey, selectedKey, tajwidOn, textId]);

  if (data === "loading") {
    return (
      <p className="mt-6 text-sm text-neutral-500 dark:text-neutral-400" aria-busy="true">
        {strings.loadingSurah}
      </p>
    );
  }

  if (data === "missing" || !selected) {
    return (
      <p
        role="alert"
        className="animate-fade-up mt-6 rounded-3xl border border-amber-700/30 bg-amber-50 p-5 text-sm leading-relaxed text-amber-950 dark:border-amber-400/30 dark:bg-amber-950/30 dark:text-amber-100"
      >
        {strings.offlineDataMissing} {strings.needsInternet}
      </p>
    );
  }

  const ayatFontClass = fonts[textId];
  const tajwidLawNamesFor = (nomorSurat: number, nomorAyat: number): string[] =>
    ayatTajwidLawIndexes(data.tajwid?.[`${nomorSurat}:${nomorAyat}`])
      .map((lawIndex) => {
        const law = TAJWID_LAWS[lawIndex];
        if (!law) return "";
        return getTajwidLawContent(law.id)?.name[locale] ?? "";
      })
      .filter(Boolean);

  return (
    <>
      <p className="animate-fade-up mt-4 text-sm text-neutral-500 dark:text-neutral-400">
        {strings.activeTranslation}:{" "}
        <span className="font-semibold text-green-800 dark:text-green-300">
          {TRANSLATION_LABELS_BY_LOCALE[locale][selected.key] ?? selected.title}
        </span>{" "}
        — {strings.changeTranslationHint}
      </p>

      {tajwidOn && data.tajwid && (
        <>
          <TajwidLegend
            strings={strings}
            locale={locale}
            fontClassName={fonts.uthmani}
            examples={Object.fromEntries(
              TAJWID_LAW_CONTENT.map((content) => {
                const text =
                  data.text[String(content.example.surah)]?.[
                    content.example.ayat - 1
                  ] ?? "";
                return [
                  content.id,
                  {
                    text,
                    segments: segmentAyatText(
                      data.tajwid?.[
                        `${content.example.surah}:${content.example.ayat}`
                      ],
                      text,
                    ),
                  },
                ];
              }),
            )}
          />
          <p className="animate-fade-up mt-3 text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
            {strings.tajwidTapHint}
          </p>
        </>
      )}
      {tajwidUnavailableNote && (
        <p
          role="note"
          className="animate-fade-up mt-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-2xl border border-green-900/20 bg-green-50 px-5 py-4 text-sm leading-relaxed text-neutral-700 dark:border-white/15 dark:bg-neutral-800 dark:text-neutral-200"
        >
          <span className="inline-flex shrink-0 items-center rounded-full bg-amber-600 px-2.5 py-1 text-xs font-bold tracking-wide text-white">
            {strings.tajwidAlphaBadge}
          </span>
          <span className="min-w-0"> {strings.tajwidUnavailable}</span>
        </p>
      )}

      {ranges.map((range, detailIndex) => {
        const surahMeta = meta[range.nomorSurat - 1];
        if (!surahMeta) return null;
        const ayatNumbers: number[] = [];
        for (let ayat = range.fromAyat; ayat <= range.toAyat; ayat++) {
          ayatNumbers.push(ayat);
        }
        return (
          <section
            key={range.nomorSurat}
            aria-label={`${surahMeta.namaLatin} (${range.nomorSurat})`}
            className={juzMode ? (detailIndex > 0 ? "mt-12" : "mt-8") : undefined}
          >
            {juzMode && (
              <div className="animate-fade-up mb-4 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-green-900 px-5 py-4 text-white shadow-sm">
                <div className="min-w-0">
                  <h2 className="text-lg font-bold tracking-tight">
                    <ReaderLink
                      offline
                      href={`/quran-apps/${range.nomorSurat}`}
                      className="rounded-md focus-visible:ring-2 focus-visible:ring-green-300 focus-visible:outline-none"
                    >
                      {range.nomorSurat}. {surahMeta.namaLatin}
                    </ReaderLink>
                  </h2>
                  <p className="mt-1 text-xs text-green-100">
                    {strings.juzSurahRange(range.fromAyat, range.toAyat)}
                  </p>
                </div>
                <span
                  className={`${fonts.uthmani} text-2xl leading-snug`}
                  lang="ar"
                  dir="rtl"
                >
                  {surahMeta.namaArab}
                </span>
              </div>
            )}

            <ol
              className="animate-fade-up mt-8 space-y-4"
              style={{ animationDelay: "80ms" }}
            >
              {ayatNumbers.map((nomorAyat) => {
                const teksArab =
                  data.text[String(range.nomorSurat)]?.[nomorAyat - 1] ?? "";
                const transRow =
                  data.translation[range.nomorSurat - 1]?.[nomorAyat - 1];
                const teksIndonesia = transRow?.[0] ?? "";
                const footnotes = transRow?.[1] ?? "";
                return (
                  <AyatCard
                    key={nomorAyat}
                    nomorSurat={range.nomorSurat}
                    nomorAyat={nomorAyat}
                    id={
                      juzMode
                        ? `ayat-${range.nomorSurat}-${nomorAyat}`
                        : undefined
                    }
                  >
                    <div className="flex items-start gap-4">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-700 text-sm font-bold text-white shadow-sm">
                        {nomorAyat}
                      </span>
                      <p
                        className={`${ayatFontClass} ayat-text min-w-0 flex-grow text-right leading-[2.15] text-green-950 antialiased sm:leading-[2.2] dark:text-green-50`}
                        dir="rtl"
                        lang="ar"
                      >
                        {tajwidOn && data.tajwid ? (
                          <TajwidAyatText
                            segments={segmentAyatText(
                              data.tajwid[`${range.nomorSurat}:${nomorAyat}`],
                              teksArab,
                            )}
                            nomorSurat={range.nomorSurat}
                            namaLatin={surahMeta.namaLatin}
                            nomorAyat={nomorAyat}
                            fontClassName={ayatFontClass}
                          />
                        ) : (
                          teksArab
                        )}
                      </p>
                    </div>
                    <div
                      dir={selected.direction === "rtl" ? "rtl" : "ltr"}
                      className={`mt-5 border-green-600/70 pl-4 dark:border-green-500/70 ${
                        selected.direction === "rtl"
                          ? "border-r-4 pr-4 pl-0 text-right"
                          : "border-l-4"
                      }`}
                    >
                      <p className="text-base leading-relaxed text-neutral-700 sm:text-lg dark:text-neutral-200">
                        {teksIndonesia}
                      </p>
                      {footnotes.trim() && (
                        <p className="mt-3 text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
                          <span className="font-semibold text-green-800 dark:text-green-300">
                            {strings.notesLabel}:
                          </span>{" "}
                          {footnotes}
                        </p>
                      )}
                    </div>
                    <AyatActions
                      nomorSurat={range.nomorSurat}
                      namaLatin={surahMeta.namaLatin}
                      nomorAyat={nomorAyat}
                      teksArab={teksArab}
                      teksIndonesia={teksIndonesia}
                      translationKey={selected.key}
                      tajwidLawNames={
                        tajwidOn
                          ? tajwidLawNamesFor(range.nomorSurat, nomorAyat)
                          : []
                      }
                    />
                  </AyatCard>
                );
              })}
            </ol>
          </section>
        );
      })}
    </>
  );
}

/**
 * Pembaca surat/juz untuk halaman /quran-apps/[nomorSurat] dan
 * /quran-apps/juz/[juz]. Online memakai `serverAyat` (render server
 * seperti semula); offline merender sendiri header, navigasi, dan ayat
 * dari JSON paket (meta + teks + terjemahan [+ tajwid]) yang terunduh —
 * termasuk surat/juz yang belum pernah dibuka.
 */
export default function Reader({
  mode,
  nomorSurat,
  juz,
  ranges,
  meta,
  translations,
  initialLocale,
  fonts,
  serverAyat,
}: ReaderProps) {
  const locale = useClientLocale(initialLocale);
  const strings = dictionaries[locale];
  const online = useOnline();
  const offlineRender = !online;

  const textId = useSyncExternalStore(
    subscribeSettings,
    getTextIdSnapshot,
    getTextIdServerSnapshot,
  );
  const settingTranslationKey = useSyncExternalStore(
    subscribeSettings,
    getTranslationKeySnapshot,
    getTranslationKeyServerSnapshot,
  );
  const tajwidSettingOn = useSyncExternalStore(
    subscribeSettings,
    getTajwidOnSnapshot,
    () => false,
  );
  const tajwidAccepted = useSyncExternalStore(
    subscribeSettings,
    getTajwidAcceptedSnapshot,
    () => false,
  );

  // Offline, dokumen yang disajikan SW bisa jadi shell surat/juz lain
  // (paket dasar hanya mengunduh satu shell per jenis rute) — nomor
  // surat/juz efektif diturunkan dari URL, bukan dari props server.
  const pathname = usePathname();
  const urlMatch =
    mode === "surah"
      ? pathname?.match(/^\/quran-apps\/(\d+)$/)
      : pathname?.match(/^\/quran-apps\/juz\/(\d+)$/);
  const urlNumber = urlMatch ? Number.parseInt(urlMatch[1], 10) : undefined;
  const effectiveNomorSurat =
    offlineRender && urlNumber ? urlNumber : nomorSurat;
  const effectiveJuz = offlineRender && urlNumber ? urlNumber : juz;
  const effectiveRanges: JuzSegment[] = offlineRender
    ? mode === "surah" && effectiveNomorSurat
      ? [
          {
            nomorSurat: effectiveNomorSurat,
            fromAyat: 1,
            toAyat:
              meta[effectiveNomorSurat - 1]?.jumlahAyatByText[textId] ??
              ranges[0]?.toAyat ??
              0,
          },
        ]
      : mode === "juz" && effectiveJuz
        ? getJuzSegments(juzKindForText(textId), effectiveJuz, (n) =>
            meta[n - 1] ? meta[n - 1].jumlahAyatByText[textId] : 0,
          )
        : ranges
    : ranges;

  const surahMeta =
    mode === "surah" && effectiveNomorSurat
      ? meta[effectiveNomorSurat - 1]
      : undefined;
  const firstMeta = meta[effectiveRanges[0]?.nomorSurat - 1];
  const lastMeta = meta[effectiveRanges[effectiveRanges.length - 1]?.nomorSurat - 1];
  const juzTotalAyat = countJuzAyat(effectiveRanges);
  const trackerNomor =
    mode === "surah"
      ? effectiveNomorSurat
      : effectiveRanges[0]?.nomorSurat;
  const trackerMeta = trackerNomor ? meta[trackerNomor - 1] : undefined;

  const backHref = mode === "surah" ? "/quran-apps?page=1" : "/quran-apps?tab=juz";
  const prevSurah =
    mode === "surah" && effectiveNomorSurat
      ? meta[effectiveNomorSurat - 2]
      : undefined;
  const nextSurah =
    mode === "surah" && effectiveNomorSurat
      ? meta[effectiveNomorSurat]
      : undefined;

  return (
    <>
      {trackerNomor && trackerMeta && (
        <LastReadTracker
          nomorSurat={trackerNomor}
          namaLatin={trackerMeta.namaLatin}
        />
      )}
      <ReaderLink
        href={backHref}
        offline={offlineRender}
        className="animate-fade-up inline-flex items-center gap-2 text-sm font-medium text-green-700 transition-all duration-300 hover:-translate-x-0.5 hover:text-green-900 dark:text-green-300 dark:hover:text-green-100"
      >
        {strings.detailBack}
      </ReaderLink>

      {mode === "surah" && surahMeta ? (
        <header className="animate-fade-up mt-6 rounded-[2rem] bg-green-900 px-6 py-10 text-center text-white shadow-lg sm:px-10">
          <p className="text-xs font-semibold tracking-widest text-green-300 uppercase">
            {strings.surahNumber(surahMeta.nomor)}
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            {surahMeta.namaLatin}
          </h1>
          <p
            className={`${fonts.uthmani} mt-4 text-4xl leading-relaxed sm:text-5xl`}
            lang="ar"
            dir="rtl"
          >
            {surahMeta.namaArab}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs font-medium">
            <span className="rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/20">
              {strings.versesLabel(surahMeta.jumlahAyatByText[textId])}
            </span>
          </div>
        </header>
      ) : mode === "juz" && effectiveJuz !== undefined && firstMeta && lastMeta ? (
        <header className="animate-fade-up mt-6 rounded-[2rem] bg-green-900 px-6 py-10 text-center text-white shadow-lg sm:px-10">
          <p className="text-xs font-semibold tracking-widest text-green-300 uppercase">
            {strings.juzRangeSummary(
              `${firstMeta.nomor}. ${firstMeta.namaLatin}`,
              `${lastMeta.nomor}. ${lastMeta.namaLatin}`,
            )}
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            {strings.juzTitle(effectiveJuz)}
          </h1>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs font-medium">
            <span className="rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/20">
              {strings.versesLabel(juzTotalAyat)}
            </span>
          </div>
        </header>
      ) : null}

      {mode === "surah" && surahMeta ? (
        <JumpToAyat jumlahAyat={surahMeta.jumlahAyatByText[textId]} />
      ) : mode === "juz" ? (
        <JuzJumpToAyat
          ranges={effectiveRanges.map((seg) => ({
            ...seg,
            namaLatin: meta[seg.nomorSurat - 1]?.namaLatin ?? "",
          }))}
        />
      ) : null}

      {offlineRender ? (
        <OfflineAyatBody
          ranges={effectiveRanges}
          juzMode={mode === "juz"}
          meta={meta}
          translations={translations}
          locale={locale}
          textId={textId}
          settingTranslationKey={settingTranslationKey}
          tajwidSettingOn={tajwidSettingOn}
          tajwidAccepted={tajwidAccepted}
          fonts={fonts}
        />
      ) : (
        serverAyat
      )}

      {mode === "surah" ? (
        <nav
          aria-label={strings.listTitle}
          className="animate-fade-up mt-10 grid gap-3 sm:grid-cols-2"
          style={{ animationDelay: "140ms" }}
        >
          {prevSurah ? (
            <ReaderLink
              href={`/quran-apps/${prevSurah.nomor}`}
              offline={offlineRender}
              className="group rounded-3xl border border-green-900/10 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-green-600/40 hover:shadow-md dark:border-white/10 dark:bg-neutral-900"
            >
              <span className="block text-xs font-semibold tracking-widest text-green-700 uppercase transition-transform duration-300 group-hover:-translate-x-0.5 dark:text-green-400">
                ← {strings.prevSurah}
              </span>
              <span className="mt-2 block font-semibold text-green-950 dark:text-white">
                {prevSurah.nomor}. {prevSurah.namaLatin}
              </span>
            </ReaderLink>
          ) : (
            <span aria-hidden="true" />
          )}
          {nextSurah && (
            <ReaderLink
              href={`/quran-apps/${nextSurah.nomor}`}
              offline={offlineRender}
              className="group rounded-3xl border border-green-900/10 bg-white p-5 text-right shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-green-600/40 hover:shadow-md dark:border-white/10 dark:bg-neutral-900"
            >
              <span className="block text-xs font-semibold tracking-widest text-green-700 uppercase transition-transform duration-300 group-hover:translate-x-0.5 dark:text-green-400">
                {strings.nextSurah} →
              </span>
              <span className="mt-2 block font-semibold text-green-950 dark:text-white">
                {nextSurah.nomor}. {nextSurah.namaLatin}
              </span>
            </ReaderLink>
          )}
        </nav>
      ) : (
        <nav
          aria-label={effectiveJuz !== undefined ? strings.juzTitle(effectiveJuz) : strings.listTitle}
          className="animate-fade-up mt-10 grid gap-3 sm:grid-cols-2"
          style={{ animationDelay: "140ms" }}
        >
          {effectiveJuz !== undefined && effectiveJuz > 1 ? (
            <ReaderLink
              href={`/quran-apps/juz/${effectiveJuz - 1}`}
              offline={offlineRender}
              className="group rounded-3xl border border-green-900/10 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-green-600/40 hover:shadow-md dark:border-white/10 dark:bg-neutral-900"
            >
              <span className="block text-xs font-semibold tracking-widest text-green-700 uppercase transition-transform duration-300 group-hover:-translate-x-0.5 dark:text-green-400">
                ← {strings.prevJuz}
              </span>
              <span className="mt-2 block font-semibold text-green-950 dark:text-white">
                {strings.juzTitle(effectiveJuz - 1)}
              </span>
            </ReaderLink>
          ) : (
            <span aria-hidden="true" />
          )}
          {effectiveJuz !== undefined && effectiveJuz < 30 && (
            <ReaderLink
              href={`/quran-apps/juz/${effectiveJuz + 1}`}
              offline={offlineRender}
              className="group rounded-3xl border border-green-900/10 bg-white p-5 text-right shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-green-600/40 hover:shadow-md dark:border-white/10 dark:bg-neutral-900"
            >
              <span className="block text-xs font-semibold tracking-widest text-green-700 uppercase transition-transform duration-300 group-hover:translate-x-0.5 dark:text-green-400">
                {strings.nextJuz} →
              </span>
              <span className="mt-2 block font-semibold text-green-950 dark:text-white">
                {strings.juzTitle(effectiveJuz + 1)}
              </span>
            </ReaderLink>
          )}
        </nav>
      )}
    </>
  );
}
