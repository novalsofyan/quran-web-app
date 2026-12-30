"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { dictionaries, type Locale } from "@/lib/i18n/dictionaries";
import { useClientLocale } from "@/lib/i18n/client";
import { readSettings, subscribeSettings } from "@/lib/settings";
import AppLink from "@/components/ui/app-link";
import { usePwaLocalMode } from "@/components/pwa/pwa-local-context";
import {
  juzKindForText,
  parseQuranTextId,
  type QuranTextId,
} from "@/lib/quran/text-choice";
import {
  resolveTranslationKey,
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
} from "@/lib/quran/tajwid-segments";
import { isTajwidActive } from "@/lib/quran/tajwid-feature";
import type { OfflineSurahMeta } from "@/lib/offline/packs";
import {
  loadOfflineAyatData,
  peekOfflineAyatData,
  type OfflineAyatData,
} from "@/lib/offline/local-cache";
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

/** Tautan baca: tetap <Link> agar navigasi client-side di mode lokal PWA. */
function ReaderLink({
  href,
  className,
  children,
  ariaLabel,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
}) {
  return (
    <AppLink href={href} className={className} aria-label={ariaLabel}>
      {children}
    </AppLink>
  );
}

const AYAT_BATCH_SIZE = 12;

/** Skeleton kartu ayat saat JSON paket sedang dimuat/di-parse. */
function AyatSkeleton() {
  return (
    <div aria-busy="true" className="mt-8 space-y-4">
      {Array.from({ length: 3 }, (_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-3xl border border-green-900/10 bg-white p-6 dark:border-white/10 dark:bg-neutral-900"
        >
          <div className="h-6 w-3/4 rounded-full bg-green-100 dark:bg-neutral-800" />
          <div className="mt-4 h-4 w-full rounded-full bg-green-100 dark:bg-neutral-800" />
          <div className="mt-2 h-4 w-2/3 rounded-full bg-green-100 dark:bg-neutral-800" />
        </div>
      ))}
    </div>
  );
}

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
  const selectedKey = resolveTranslationKey(
    translations,
    locale,
    settingTranslationKey || undefined,
  );
  const selected = translations.find(
    (translation) => translation.key === selectedKey,
  );

  const tajwidOn = isTajwidActive({
    settingOn: tajwidSettingOn,
    warningAccepted: tajwidAccepted,
    textId,
  });
  const tajwidUnavailableNote =
    !tajwidOn && tajwidSettingOn && tajwidAccepted && textId !== "uthmani";

  const loadKey = `${textId}|${selectedKey}|${tajwidOn ? "tajwid" : ""}`;
  const [cache, setCache] = useState<{
    key: string;
    data: OfflineAyatData | "missing";
  } | null>(null);
  const peeked = selected
    ? peekOfflineAyatData(textId, selectedKey, tajwidOn)
    : undefined;
  // Hasil untuk kunci muatan saat ini (dari memori bila sudah pernah
  // di-parse); selain itu skeleton loading.
  const data: OfflineAyatData | "missing" | "loading" =
    !selectedKey
      ? "missing"
      : cache && cache.key === loadKey
        ? cache.data
        : peeked
          ? peeked
          : "loading";

  useEffect(() => {
    if (!selectedKey || peeked !== undefined) return;
    if (cache && cache.key === loadKey) return;
    let cancelled = false;
    void (async () => {
      try {
        const payload = await loadOfflineAyatData(
          textId,
          selectedKey,
          tajwidOn,
        );
        if (!cancelled) setCache({ key: loadKey, data: payload });
      } catch {
        if (!cancelled) setCache({ key: loadKey, data: "missing" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [cache, loadKey, peeked, selectedKey, tajwidOn, textId]);

  const totalAyat = ranges.reduce(
    (sum, range) => sum + Math.max(0, range.toAyat - range.fromAyat + 1),
    0,
  );
  const [progressive, setProgressive] = useState<{
    key: string;
    count: number;
  }>({ key: loadKey, count: AYAT_BATCH_SIZE });
  const visibleCount =
    progressive.key === loadKey
      ? Math.min(progressive.count, totalAyat)
      : Math.min(AYAT_BATCH_SIZE, totalAyat);

  useEffect(() => {
    if (visibleCount >= totalAyat) return;
    const timer = window.setTimeout(() => {
      setProgressive({
        key: loadKey,
        count: Math.min(totalAyat, visibleCount + AYAT_BATCH_SIZE),
      });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadKey, visibleCount, totalAyat]);

  if (data === "loading") {
    return <AyatSkeleton />;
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

  const visibleSections = ranges
    .map((range, index) => {
      const before = ranges
        .slice(0, index)
        .reduce(
          (sum, prev) => sum + Math.max(0, prev.toAyat - prev.fromAyat + 1),
          0,
        );
      const total = Math.max(0, range.toAyat - range.fromAyat + 1);
      const take = Math.min(total, Math.max(0, visibleCount - before));
      const ayatNumbers = Array.from({ length: take }, (_, i) => range.fromAyat + i);
      return { range, ayatNumbers };
    })
    .filter((section) => section.ayatNumbers.length > 0);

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

      {visibleSections.map(({ range, ayatNumbers }, detailIndex) => {
        const surahMeta = meta[range.nomorSurat - 1];
        if (!surahMeta) return null;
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
      {visibleCount < totalAyat && (
        <div aria-hidden="true" className="mt-8 space-y-4">
          {Array.from({ length: 2 }, (_, index) => (
            <div
              key={index}
              className="animate-pulse rounded-3xl border border-green-900/10 bg-white p-6 dark:border-white/10 dark:bg-neutral-900"
            >
              <div className="h-6 w-3/4 rounded-full bg-green-100 dark:bg-neutral-800" />
              <div className="mt-4 h-4 w-full rounded-full bg-green-100 dark:bg-neutral-800" />
            </div>
          ))}
        </div>
      )}
    </>
  );
}

/**
 * Pembaca surat/juz untuk halaman /quran-apps/[nomorSurat] dan
 * /quran-apps/juz/[juz]. Mode PWA terpasang dengan paket teks +
 * terjemahan aktif terunduh selalu merender dari JSON lokal (online
 * maupun offline); selain itu memakai `serverAyat` (SSR seperti semula).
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
  const localRender = usePwaLocalMode();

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

  // Mode lokal: nomor surat/juz efektif mengikuti URL (navigasi client-side
  // pushState) sehingga tidak pernah menampilkan isi dari shell rute lain.
  const pathname = usePathname();
  const urlMatch =
    mode === "surah"
      ? pathname?.match(/^\/quran-apps\/(\d+)$/)
      : pathname?.match(/^\/quran-apps\/juz\/(\d+)$/);
  const urlNumber = urlMatch ? Number.parseInt(urlMatch[1], 10) : undefined;
  const effectiveNomorSurat =
    localRender && urlNumber ? urlNumber : nomorSurat;
  const effectiveJuz = localRender && urlNumber ? urlNumber : juz;
  const effectiveRanges: JuzSegment[] = localRender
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

      {localRender ? (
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
