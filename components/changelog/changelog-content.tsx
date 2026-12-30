"use client";

import { useEffect, useMemo, useState } from "react";
import { dictionaries, type Locale } from "@/lib/i18n/dictionaries";
import { useClientLocale } from "@/lib/i18n/client";
import {
  CHANGELOG,
  CHANGELOG_TAGS,
  getChangelogPage,
  type ChangelogTag,
} from "@/lib/changelog";

const MAX_VISIBLE_PAGES = 5;

const baseLinkClassName =
  "flex h-10 min-w-10 items-center justify-center rounded-full border px-3 text-sm font-medium transition-all duration-300 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none dark:focus-visible:ring-offset-neutral-950";
const idleLinkClassName = `${baseLinkClassName} border-green-900/15 bg-white text-neutral-700 hover:-translate-y-0.5 hover:border-green-600 hover:bg-green-50 hover:text-green-800 dark:border-white/15 dark:bg-neutral-900 dark:hover:border-green-500/50 dark:hover:bg-neutral-800`;

/**
 * Isi halaman /changelog sebagai Client Component: filter tag & paginasi
 * tidak lagi navigasi server, sehingga halaman (termasuk semua entri
 * dari data lokal lib/changelog.ts) tetap benar saat offline dan teksnya
 * mengikuti bahasa aktif dari pengaturan lokal.
 */
export default function ChangelogContent({
  initialLocale,
  initialTag,
  initialPage,
}: {
  initialLocale: Locale;
  initialTag?: ChangelogTag;
  initialPage: number;
}) {
  const locale = useClientLocale(initialLocale);
  const strings = dictionaries[locale];
  const [tag, setTag] = useState<ChangelogTag | undefined>(initialTag);
  const [page, setPage] = useState(initialPage);

  const { entries, totalPage, total } = useMemo(
    () => getChangelogPage(page, tag),
    [page, tag],
  );
  const currentPage = Number.isFinite(page)
    ? Math.min(Math.max(Math.trunc(page), 1), totalPage)
    : 1;
  const latestId = CHANGELOG[0]?.id;

  // Perbarui URL tanpa navigasi (tetap berfungsi offline).
  useEffect(() => {
    const params = new URLSearchParams();
    if (tag) params.set("tag", tag);
    if (currentPage > 1) params.set("page", String(currentPage));
    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      query ? `/changelog?${query}` : "/changelog",
    );
  }, [tag, currentPage]);

  const filterBaseClassName =
    "rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none active:scale-[0.97]";

  const pageButtonClassName = (active: boolean) =>
    active
      ? `${baseLinkClassName} border-green-700 bg-green-700 font-bold text-white shadow-md`
      : idleLinkClassName;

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

  return (
    <>
      <header className="animate-fade-up max-w-3xl">
        <p className="text-xs font-semibold tracking-widest text-green-700 uppercase dark:text-green-400">
          {strings.changelogEyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-green-950 sm:text-4xl dark:text-white">
          {strings.changelogTitle}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-neutral-600 dark:text-neutral-300">
          {strings.changelogSubtitle}
        </p>
        <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
          {strings.changelogPageInfo(total)}
        </p>
      </header>

      <nav
        aria-label={strings.changelogFilterLabel}
        className="animate-fade-up mt-6 flex flex-wrap items-center gap-2"
        style={{ animationDelay: "60ms" }}
      >
        <button
          type="button"
          aria-current={!tag ? "page" : undefined}
          onClick={() => {
            setTag(undefined);
            setPage(1);
          }}
          className={`${filterBaseClassName} ${
            !tag
              ? "bg-green-700 text-white shadow-md hover:bg-green-800"
              : "bg-white text-neutral-700 ring-1 ring-green-900/15 hover:-translate-y-0.5 hover:border-green-600/50 hover:bg-green-50 hover:text-green-800 hover:shadow-sm dark:bg-neutral-800 dark:text-neutral-200 dark:ring-white/15 dark:hover:bg-neutral-700"
          }`}
        >
          {strings.changelogAllTags}
        </button>
        {CHANGELOG_TAGS.map((tagKey) => {
          const active = tag === tagKey;
          return (
            <button
              key={tagKey}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => {
                setTag(tagKey);
                setPage(1);
              }}
              className={`${filterBaseClassName} ${
                active
                  ? "bg-green-700 text-white shadow-md hover:bg-green-800"
                  : "bg-white text-neutral-700 ring-1 ring-green-900/15 hover:-translate-y-0.5 hover:border-green-600/50 hover:bg-green-50 hover:text-green-800 hover:shadow-sm dark:bg-neutral-800 dark:text-neutral-200 dark:ring-white/15 dark:hover:bg-neutral-700"
              }`}
            >
              {strings.changelogTags[tagKey]}
            </button>
          );
        })}
      </nav>

      <ol className="mt-8 space-y-4 border-l-2 border-green-700/20 pl-5 sm:pl-7 dark:border-white/10">
        {entries.map((entry, index) => (
          <li
            key={entry.id}
            className="animate-fade-up relative"
            style={{ animationDelay: `${100 + index * 50}ms` }}
          >
            <span
              aria-hidden="true"
              className="absolute top-6 -left-[27px] h-3 w-3 rounded-full bg-green-700 ring-4 ring-[#f6f9f6] sm:-left-[35px] dark:ring-neutral-950"
            />
            <article className="rounded-3xl border border-green-900/10 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-green-600/40 hover:shadow-md sm:p-6 dark:border-white/10 dark:bg-neutral-900">
              <div className="flex flex-wrap items-center gap-2">
                <time
                  dateTime={entry.date}
                  className="rounded-full bg-green-700 px-3 py-1 text-xs font-bold text-white"
                >
                  {entry.date}
                </time>
                <span className="rounded-full bg-green-950 px-2.5 py-1 text-[11px] font-bold text-green-50 ring-1 ring-green-700/30 dark:bg-green-300 dark:text-green-950 dark:ring-white/10">
                  v{entry.version}
                </span>
                <span className="rounded-full bg-green-50 px-2.5 py-1 text-[11px] font-semibold text-green-800 ring-1 ring-green-700/15 dark:bg-green-950 dark:text-green-300 dark:ring-white/10">
                  {strings.changelogTags[entry.tag]}
                </span>
                {entry.id === latestId && (
                  <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                    {strings.changelogLatest}
                  </span>
                )}
              </div>

              <h2 className="mt-3 text-lg font-bold tracking-tight text-green-950 dark:text-white">
                {entry.title[locale]}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600 sm:text-base dark:text-neutral-300">
                {entry.description[locale]}
              </p>
            </article>
          </li>
        ))}
      </ol>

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
              className={pageButtonClassName(visiblePage === currentPage)}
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
  );
}
