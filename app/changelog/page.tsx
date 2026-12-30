import { Suspense } from "react";
import type { Metadata } from "next";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/server";
import { getChangelogPage, isChangelogTag } from "@/lib/changelog";
import ChangelogContent from "@/components/changelog/changelog-content";

export async function generateMetadata(): Promise<Metadata> {
  return { title: dictionaries[await getLocale()].changelogTitle };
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

async function ChangelogSection({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[]; tag?: string | string[] }>;
}) {
  const { page, tag } = await searchParams;
  const locale = await getLocale();
  const rawTag = typeof tag === "string" ? tag : undefined;
  const activeTag = isChangelogTag(rawTag) ? rawTag : undefined;
  const requestedPage = Number.parseInt(
    typeof page === "string" ? page : "1",
    10,
  );
  const safePage = Number.isNaN(requestedPage) ? 1 : requestedPage;
  // Validasi rentang awal dari server; client menghitung sisanya sendiri.
  const { currentPage } = getChangelogPage(safePage, activeTag);
  return (
    <ChangelogContent
      initialLocale={locale}
      initialTag={activeTag}
      initialPage={currentPage}
    />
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
        <ChangelogSection searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
