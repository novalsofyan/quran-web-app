import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/server";
import {
  CHANGELOG,
  CHANGELOG_TAGS,
  getChangelogPage,
  isChangelogTag,
} from "@/lib/changelog";
import Pagination from "@/components/ui/pagination";

export function generateMetadata(): Metadata {
  return { title: dictionaries.en.changelogTitle };
}

function ChangelogFallback() {
  return (
    <div aria-busy="true">
      <div className="h-3 w-32 animate-pulse rounded-full bg-green-200 dark:bg-neutral-800" />
      <div className="mt-4 h-9 w-56 animate-pulse rounded-full bg-green-200 dark:bg-neutral-800" />
      <div className="mt-3 h-4 w-full max-w-xl animate-pulse rounded-full bg-green-200 dark:bg-neutral-800" />
      <div className="mt-8 space-y-4">
        {Array.from({ length: 3 }, (_, i) => (
          <div
            key={i}
            className="animate-pulse rounded-3xl border border-green-900/10 bg-white p-6 dark:border-white/10 dark:bg-neutral-900"
          >
            <div className="h-5 w-24 rounded-full bg-green-100 dark:bg-neutral-800" />
            <div className="mt-4 h-5 w-2/3 rounded-full bg-green-100 dark:bg-neutral-800" />
            <div className="mt-3 h-4 w-full rounded-full bg-green-100 dark:bg-neutral-800" />
            <div className="mt-2 h-4 w-1/2 rounded-full bg-green-100 dark:bg-neutral-800" />
          </div>
        ))}
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}

async function ChangelogContent({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string | string[];
    tag?: string | string[];
  }>;
}) {
  const { page, tag } = await searchParams;
  const locale = await getLocale();
  const strings = dictionaries[locale];

  const rawTag = typeof tag === "string" ? tag : undefined;
  const activeTag = isChangelogTag(rawTag) ? rawTag : undefined;
  const requestedPage = Number.parseInt(
    typeof page === "string" ? page : "1",
    10,
  );
  const { entries, totalPage, currentPage, total } = getChangelogPage(
    Number.isNaN(requestedPage) ? 1 : requestedPage,
    activeTag,
  );
  const latestId = CHANGELOG[0]?.id;
  const filterBaseClassName =
    "rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none active:scale-[0.97]";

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
        className="mt-6 flex flex-wrap items-center gap-2"
      >
        <Link
          href="/changelog"
          aria-current={!activeTag ? "page" : undefined}
          className={`${filterBaseClassName} ${
            !activeTag
              ? "bg-green-700 text-white shadow-md hover:bg-green-800"
              : "bg-white text-neutral-700 ring-1 ring-green-900/15 hover:-translate-y-0.5 hover:border-green-600/50 hover:bg-green-50 hover:text-green-800 hover:shadow-sm dark:bg-neutral-800 dark:text-neutral-200 dark:ring-white/15 dark:hover:bg-neutral-700"
          }`}
        >
          {strings.changelogAllTags}
        </Link>
        {CHANGELOG_TAGS.map((tagKey) => {
          const active = activeTag === tagKey;
          return (
            <Link
              key={tagKey}
              href={`/changelog?tag=${tagKey}`}
              aria-current={active ? "page" : undefined}
              className={`${filterBaseClassName} ${
                active
                  ? "bg-green-700 text-white shadow-md hover:bg-green-800"
                  : "bg-white text-neutral-700 ring-1 ring-green-900/15 hover:-translate-y-0.5 hover:border-green-600/50 hover:bg-green-50 hover:text-green-800 hover:shadow-sm dark:bg-neutral-800 dark:text-neutral-200 dark:ring-white/15 dark:hover:bg-neutral-700"
              }`}
            >
              {strings.changelogTags[tagKey]}
            </Link>
          );
        })}
      </nav>

      <ol className="mt-8 space-y-4 border-l-2 border-green-700/20 pl-5 sm:pl-7 dark:border-white/10">
        {entries.map((entry) => (
          <li key={entry.id} className="relative">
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

              <div className="mt-4 flex flex-wrap items-center gap-1.5">
                {entry.commits.map((hash) => (
                  <a
                    key={hash}
                    href={`https://github.com/novalsofyan/quran-web-app/commit/${hash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-neutral-100 px-2.5 py-1 font-mono text-[11px] text-neutral-600 transition-colors duration-300 hover:bg-green-50 hover:text-green-800 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-green-950 dark:hover:text-green-300"
                  >
                    {hash}
                  </a>
                ))}
              </div>
            </article>
          </li>
        ))}
      </ol>

      {totalPage > 1 && (
        <Pagination
          basePath="/changelog"
          totalPage={totalPage}
          currentPage={currentPage}
          query={activeTag ? { tag: activeTag } : undefined}
          labels={{
            nav: strings.paginationNav,
            first: strings.paginationFirst,
            prev: strings.paginationPrev,
            next: strings.paginationNext,
            last: strings.paginationLast,
          }}
        />
      )}
    </>
  );
}

export default function Page(props: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  return (
    <main className="mx-auto w-full max-w-4xl grow px-4 pt-10 pb-16 sm:px-6">
      {/* `searchParams` & locale dari cookie adalah runtime API: dibaca
          di dalam <Suspense> agar shell tetap bisa di-prerender. */}
      <Suspense fallback={<ChangelogFallback />}>
        <ChangelogContent searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
