"use client";

import { useEffect, useMemo, useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { dictionaries, type Locale } from "@/lib/i18n/dictionaries";
import { useClientLocale, useMounted } from "@/lib/i18n/client";
import { readSettings, subscribeSettings } from "@/lib/settings";
import {
  juzKindForText,
  parseQuranTextId,
  type QuranTextId,
} from "@/lib/quran/text-choice";
import { countJuzAyat, getJuzSegments } from "@/lib/quran/juz";
import { matchesSurahQuery } from "@/lib/quran/search-normalize";
import {
  parseReadingMode,
  type ReadingMode,
} from "@/lib/quran/reading-mode";
import { saveReadingMode } from "./reading-tabs";
import LastReadCard from "./last-read-card";
import {
  offlineMetaUrl,
  type OfflineMetaPayload,
  type OfflineSurahMeta,
} from "@/lib/offline/packs";
import { useOnline } from "@/lib/offline/client";

const PAGE_SIZE = 12;
const MAX_VISIBLE_PAGES = 5;

function getTextIdSnapshot(): QuranTextId {
  return parseQuranTextId(readSettings().quranTextId);
}
function getTextIdServerSnapshot(): QuranTextId {
  return parseQuranTextId(undefined);
}
function getReadingModeSnapshot(): ReadingMode {
  return parseReadingMode(readSettings().readingMode);
}

const baseLinkClassName =
  "flex h-10 min-w-10 items-center justify-center rounded-full border px-3 text-sm font-medium transition-all duration-300 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none dark:focus-visible:ring-offset-neutral-950";
const idleLinkClassName = `${baseLinkClassName} border-green-900/15 bg-white text-neutral-700 hover:-translate-y-0.5 hover:border-green-600 hover:bg-green-50 hover:text-green-800 dark:border-white/15 dark:bg-neutral-900 dark:hover:border-green-500/50 dark:hover:bg-neutral-800`;

/**
 * Daftar surat/juz sebagai Client Component: pencarian, paginasi, dan
 * tab Surah/Juz dikelola client (state + history.replaceState) dari
 * meta 114 surat — props server saat online, JSON paket meta saat
 * offline — sehingga daftar tetap berfungsi penuh di mode pesawat.
 */
export default function SurahListClient({
  initialMeta,
  initialLocale,
  initialTab,
  initialTabFromUrl,
  initialQuery,
  initialPage,
  initialTextId,
  arabicNameFontClass,
}: {
  initialMeta: OfflineSurahMeta[];
  initialLocale: Locale;
  initialTab: ReadingMode;
  initialTabFromUrl: boolean;
  initialQuery: string;
  initialPage: number;
  initialTextId: QuranTextId;
  arabicNameFontClass: string;
}) {
  const locale = useClientLocale(initialLocale);
  const strings = dictionaries[locale];
  const online = useOnline();
  const offline = !online;

  const [meta, setMeta] = useState<OfflineSurahMeta[]>(initialMeta);
  const [tab, setTab] = useState<ReadingMode>(initialTab);
  const [tabTouched, setTabTouched] = useState(false);
  const [query, setQuery] = useState(initialQuery);
  const [page, setPage] = useState(initialPage);
  const hydrated = useMounted();

  const liveTextId = useSyncExternalStore(
    subscribeSettings,
    getTextIdSnapshot,
    getTextIdServerSnapshot,
  );
  const liveReadingMode = useSyncExternalStore(
    subscribeSettings,
    getReadingModeSnapshot,
    () => "surah" as ReadingMode,
  );
  const textId = hydrated ? liveTextId : initialTextId;

  // Tab eksplisit dari URL (?tab=) disimpan sebagai preferensi —
  // perilaku lama ReadingTabs, kini cukup efek samping localStorage.
  useEffect(() => {
    if (initialTabFromUrl) saveReadingMode(initialTab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Setelah mount, preferensi tab terakhir di pengaturan lokal
  // mengambil alih tab awal — kecuali pengguna sudah memilih tab
  // sendiri sesi ini. Pola adjust-state-saat-render (seperti
  // TranslationPicker) agar tidak ada setState sinkron di effect.
  const [syncedReadingMode, setSyncedReadingMode] =
    useState<ReadingMode>(liveReadingMode);
  if (hydrated && !initialTabFromUrl && !tabTouched && syncedReadingMode !== liveReadingMode) {
    setSyncedReadingMode(liveReadingMode);
    setTab(liveReadingMode);
  }

  // Offline: ambil meta dari JSON paket (service worker cache-first).
  useEffect(() => {
    if (!offline) return;
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch(offlineMetaUrl());
        if (!res.ok) return;
        const payload = (await res.json()) as OfflineMetaPayload;
        if (!cancelled && payload.surah.length > 0) setMeta(payload.surah);
      } catch {
        // Gagal: tetap pakai meta props server dari dokumen ter-cache.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [offline]);

  const trimmedQuery = query.trim().slice(0, 100);
  const hasilPencarian = useMemo(
    () =>
      trimmedQuery
        ? meta.filter((surat) => matchesSurahQuery(trimmedQuery, surat))
        : meta,
    [meta, trimmedQuery],
  );
  const totalPage = Math.max(1, Math.ceil(hasilPencarian.length / PAGE_SIZE));
  const currentPage = Math.min(Math.max(page, 1), totalPage);
  const indexAwal = (currentPage - 1) * PAGE_SIZE;
  const suratUntukHalamanIni = hasilPencarian.slice(
    indexAwal,
    indexAwal + PAGE_SIZE,
  );
  const juzKind = juzKindForText(textId);

  // Sinkronkan URL tanpa navigasi (aman offline).
  useEffect(() => {
    if (!hydrated) return;
    const params = new URLSearchParams();
    params.set("tab", tab);
    if (tab === "surah") {
      if (currentPage > 1) params.set("page", String(currentPage));
      if (trimmedQuery) params.set("q", trimmedQuery);
    }
    window.history.replaceState(null, "", `/quran-apps?${params.toString()}`);
  }, [hydrated, tab, currentPage, trimmedQuery]);

  const pilihTab = (mode: ReadingMode) => {
    setTabTouched(true);
    setTab(mode);
    saveReadingMode(mode);
    if (mode === "juz") setPage(1);
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTabTouched(true);
    setTab("surah");
    setPage(1);
  };

  const tabClass = (active: boolean) =>
    `rounded-full px-5 py-2 text-sm font-semibold transition-all duration-300 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none ${
      active
        ? "bg-green-700 text-white shadow-sm"
        : "text-green-900 hover:bg-green-50 dark:text-green-200 dark:hover:bg-neutral-800"
    }`;

  const start = Math.max(
    1,
    Math.min(
      currentPage - Math.floor(MAX_VISIBLE_PAGES / 2),
      totalPage - MAX_VISIBLE_PAGES + 1,
    ),
  );
  const visiblePages = Array.from(
    { length: Math.min(MAX_VISIBLE_PAGES, totalPage) },
    (_, i) => start + i,
  );

  const cardClassName =
    "animate-fade-up group flex flex-col rounded-3xl border border-green-900/10 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-green-600/40 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none dark:border-white/10 dark:bg-neutral-900 dark:hover:border-green-500/50";

  return (
    <>
      <header className="animate-fade-up max-w-2xl">
        <p className="text-xs font-semibold tracking-widest text-green-700 uppercase dark:text-green-400">
          {strings.listEyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-green-950 sm:text-4xl dark:text-white">
          {strings.listTitle}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-neutral-600 dark:text-neutral-300">
          {strings.listSubtitle}
        </p>
      </header>

      <div className="[&>section]:px-0">
        <LastReadCard />
      </div>

      <nav
        aria-label={strings.listTitle}
        className="animate-fade-up mt-8 inline-flex rounded-full border border-green-900/15 bg-white p-1 shadow-sm dark:border-white/15 dark:bg-neutral-900"
        style={{ animationDelay: "60ms" }}
      >
        <button
          type="button"
          aria-current={tab === "surah" ? "page" : undefined}
          onClick={() => pilihTab("surah")}
          className={tabClass(tab === "surah")}
        >
          {strings.tabSurah}
        </button>
        <button
          type="button"
          aria-current={tab === "juz" ? "page" : undefined}
          onClick={() => pilihTab("juz")}
          className={tabClass(tab === "juz")}
        >
          {strings.tabJuz}
        </button>
      </nav>

      {tab === "juz" ? (
        <>
          <p className="animate-fade-up mt-6 max-w-2xl text-base leading-relaxed text-neutral-600 dark:text-neutral-300">
            {strings.juzListSubtitle}
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 30 }, (_, i) => i + 1).map((juz, index) => {
              const segments = getJuzSegments(juzKind, juz, (n) =>
                meta[n - 1]
                  ? meta[n - 1].jumlahAyatByText[textId]
                  : 0,
              );
              const first = meta[segments[0].nomorSurat - 1];
              const last =
                meta[segments[segments.length - 1].nomorSurat - 1];
              if (!first || !last) return null;
              const href = `/quran-apps/juz/${juz}`;
              const content = (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-50 text-sm font-bold text-green-800 ring-1 ring-green-700/15 transition-colors duration-300 group-hover:bg-green-700 group-hover:text-white dark:bg-green-950 dark:text-green-300 dark:ring-white/10 dark:group-hover:bg-green-700 dark:group-hover:text-white">
                      {juz}
                    </span>
                    <span className="text-right text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
                      {segments[0].nomorSurat}:{segments[0].fromAyat} –{" "}
                      {segments[segments.length - 1].nomorSurat}:
                      {segments[segments.length - 1].toAyat}
                    </span>
                  </div>
                  <h2 className="mt-5 text-lg font-semibold text-green-950 dark:text-white">
                    {strings.juzTitle(juz)}
                  </h2>
                  <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">
                    {strings.juzRangeSummary(
                      `${first.nomor}. ${first.namaLatin}`,
                      `${last.nomor}. ${last.namaLatin}`,
                    )}
                  </p>
                  <div className="mt-auto flex items-center justify-between pt-5">
                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-800 ring-1 ring-green-700/15 dark:bg-green-950 dark:text-green-300 dark:ring-white/10">
                      {strings.versesLabel(countJuzAyat(segments))}
                    </span>
                    <span className="text-sm font-semibold text-green-700 transition-all duration-300 group-hover:translate-x-1 dark:text-green-300">
                      {strings.readSurah}
                    </span>
                  </div>
                </>
              );
              return offline ? (
                <a
                  key={juz}
                  href={href}
                  className={cardClassName}
                  style={{ animationDelay: `${Math.min(index, 11) * 50}ms` }}
                >
                  {content}
                </a>
              ) : (
                <Link
                  key={juz}
                  href={href}
                  className={cardClassName}
                  style={{ animationDelay: `${Math.min(index, 11) * 50}ms` }}
                >
                  {content}
                </Link>
              );
            })}
          </div>
        </>
      ) : (
        <>
          <form
            onSubmit={handleSearch}
            className="animate-fade-up mt-8 flex flex-wrap items-center gap-2"
            style={{ animationDelay: "80ms" }}
          >
            <input
              type="search"
              name="q"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder={strings.searchSurahPlaceholder}
              aria-label={strings.searchSurahPlaceholder}
              className="h-10 min-w-0 grow rounded-full border border-green-900/15 bg-white px-4 py-0 text-sm text-neutral-800 shadow-sm focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none dark:border-white/15 dark:bg-neutral-900 dark:text-neutral-100"
            />
            <button type="submit" className="btn-primary h-10 px-5 py-0 text-sm">
              {strings.searchSurahButton}
            </button>
            {trimmedQuery && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setPage(1);
                }}
                className="btn-secondary h-10 px-5 py-0 text-sm"
              >
                {strings.clearSearch}
              </button>
            )}
          </form>

          {trimmedQuery && hasilPencarian.length === 0 && (
            <p className="animate-fade-up mt-8 text-neutral-600 dark:text-neutral-300">
              {strings.searchNoResults(trimmedQuery)}
            </p>
          )}

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {suratUntukHalamanIni.map((surat, index) => {
              const href = `/quran-apps/${surat.nomor}`;
              const content = (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-50 text-sm font-bold text-green-800 ring-1 ring-green-700/15 transition-colors duration-300 group-hover:bg-green-700 group-hover:text-white dark:bg-green-950 dark:text-green-300 dark:ring-white/10 dark:group-hover:bg-green-700 dark:group-hover:text-white">
                      {surat.nomor}
                    </span>
                    <span
                      className={`${arabicNameFontClass} text-2xl leading-snug text-green-900 dark:text-green-200`}
                      lang="ar"
                      dir="rtl"
                    >
                      {surat.namaArab}
                    </span>
                  </div>
                  <h2 className="mt-5 text-lg font-semibold text-green-950 dark:text-white">
                    {surat.namaLatin}
                  </h2>
                  <div className="mt-auto flex items-center justify-between pt-5">
                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-800 ring-1 ring-green-700/15 dark:bg-green-950 dark:text-green-300 dark:ring-white/10">
                      {strings.versesLabel(surat.jumlahAyatByText[textId])}
                    </span>
                    <span className="text-sm font-semibold text-green-700 transition-all duration-300 group-hover:translate-x-1 dark:text-green-300">
                      {strings.readSurah}
                    </span>
                  </div>
                </>
              );
              return offline ? (
                <a
                  key={surat.nomor}
                  href={href}
                  className={cardClassName}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {content}
                </a>
              ) : (
                <Link
                  key={surat.nomor}
                  href={href}
                  className={cardClassName}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {content}
                </Link>
              );
            })}
          </div>

          {totalPage > 1 && (
            <nav
              aria-label={strings.paginationNav}
              className="animate-fade-up mt-10 flex flex-wrap items-center justify-center gap-2"
            >
              {currentPage > 3 && (
                <button
                  type="button"
                  onClick={() => setPage(1)}
                  className={idleLinkClassName}
                  aria-label={strings.paginationFirst}
                >
                  &laquo;
                </button>
              )}
              {currentPage > 1 && (
                <button
                  type="button"
                  onClick={() => setPage(currentPage - 1)}
                  className={idleLinkClassName}
                  aria-label={strings.paginationPrev}
                >
                  &lsaquo;
                </button>
              )}
              {visiblePages.map((visiblePage) => (
                <button
                  key={visiblePage}
                  type="button"
                  aria-current={visiblePage === currentPage ? "page" : undefined}
                  onClick={() => setPage(visiblePage)}
                  className={
                    visiblePage === currentPage
                      ? `${baseLinkClassName} border-green-700 bg-green-700 font-bold text-white shadow-md`
                      : idleLinkClassName
                  }
                >
                  {visiblePage}
                </button>
              ))}
              {currentPage < totalPage && (
                <button
                  type="button"
                  onClick={() => setPage(currentPage + 1)}
                  className={idleLinkClassName}
                  aria-label={strings.paginationNext}
                >
                  &rsaquo;
                </button>
              )}
              {currentPage < totalPage - 2 && (
                <button
                  type="button"
                  onClick={() => setPage(totalPage)}
                  className={idleLinkClassName}
                  aria-label={strings.paginationLast}
                >
                  &raquo;
                </button>
              )}
            </nav>
          )}
        </>
      )}
    </>
  );
}
