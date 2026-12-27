import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getSuratList } from "@/lib/quran/api";
import { fontQuran } from "@/lib/quran/font";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/server";
import LastReadCard from "@/components/quran/last-read-card";
import Pagination from "@/components/ui/pagination";

export function generateMetadata(): Metadata {
  return { title: dictionaries.en.listTitle };
}

const PAGE_SIZE = 12;

function SuratListFallback() {
  return (
    <div aria-busy="true">
      <div className="h-3 w-32 animate-pulse rounded-full bg-green-200 dark:bg-neutral-800" />
      <div className="mt-4 h-9 w-56 animate-pulse rounded-full bg-green-200 dark:bg-neutral-800" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: PAGE_SIZE }, (_, i) => (
          <div
            key={i}
            className="animate-pulse rounded-3xl border border-green-900/10 bg-white p-6 dark:border-white/10 dark:bg-neutral-900"
          >
            <div className="h-4 w-2/3 rounded-full bg-green-100 dark:bg-neutral-800" />
            <div className="mt-4 h-4 w-1/3 rounded-full bg-green-100 dark:bg-neutral-800" />
            <div className="mt-6 h-9 w-28 rounded-full bg-green-100 dark:bg-neutral-800" />
          </div>
        ))}
      </div>
      <span className="sr-only">Memuat daftar surat…</span>
    </div>
  );
}

async function SuratList({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[]; q?: string | string[] }>;
}) {
  const { page, q } = await searchParams;
  const [daftarSurat, locale] = await Promise.all([getSuratList(), getLocale()]);
  const strings = dictionaries[locale];

  // Pencarian sura (?q=): cocokkan nama Latin/Arab atau nomor surat.
  const query = (typeof q === "string" ? q.trim() : "").slice(0, 100);
  const isNumericQuery = /^\d+$/.test(query);
  const hasilPencarian = query
    ? daftarSurat.filter(
        (surat) =>
          surat.namaLatin.toLocaleLowerCase().includes(query.toLocaleLowerCase()) ||
          surat.namaArab.includes(query) ||
          (isNumericQuery && String(surat.nomor).includes(query)),
      )
    : daftarSurat;

  const totalPage = Math.max(1, Math.ceil(hasilPencarian.length / PAGE_SIZE));

  // Ambil parameter ?page= dari URL, defaultnya "1"; clamp ke rentang valid.
  const requestedPage = Number.parseInt(
    typeof page === "string" ? page : "1",
    10,
  );
  const halamanAktif = Number.isNaN(requestedPage)
    ? 1
    : Math.min(Math.max(requestedPage, 1), totalPage);

  const indexAwal = (halamanAktif - 1) * PAGE_SIZE;
  const suratUntukHalamanIni = hasilPencarian.slice(
    indexAwal,
    indexAwal + PAGE_SIZE,
  );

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

      <form
        method="get"
        action="/quran-apps"
        className="animate-fade-up mt-8 flex flex-wrap items-center gap-2"
        style={{ animationDelay: "80ms" }}
      >
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder={strings.searchSurahPlaceholder}
          aria-label={strings.searchSurahPlaceholder}
          className="h-10 min-w-0 grow rounded-full border border-green-900/15 bg-white px-4 py-0 text-sm text-neutral-800 shadow-sm focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none dark:border-white/15 dark:bg-neutral-900 dark:text-neutral-100"
        />
        <button type="submit" className="btn-primary h-10 px-5 py-0 text-sm">
          {strings.searchSurahButton}
        </button>
        {query && (
          <Link href="/quran-apps" className="btn-secondary h-10 px-5 py-0 text-sm">
            {strings.clearSearch}
          </Link>
        )}
      </form>

      {query && hasilPencarian.length === 0 && (
        <p className="animate-fade-up mt-8 text-neutral-600 dark:text-neutral-300">
          {strings.searchNoResults(query)}
        </p>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {suratUntukHalamanIni.map((surat, index) => (
          <Link
            key={surat.nomor}
            href={`/quran-apps/${surat.nomor}`}
            className="animate-fade-up group flex flex-col rounded-3xl border border-green-900/10 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-green-600/40 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none dark:border-white/10 dark:bg-neutral-900 dark:hover:border-green-500/50"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="flex items-start justify-between gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-50 text-sm font-bold text-green-800 ring-1 ring-green-700/15 transition-colors duration-300 group-hover:bg-green-700 group-hover:text-white dark:bg-green-950 dark:text-green-300 dark:ring-white/10 dark:group-hover:bg-green-700 dark:group-hover:text-white">
                {surat.nomor}
              </span>
              <span
                className={`${fontQuran.className} text-2xl leading-snug text-green-900 dark:text-green-200`}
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
                {strings.versesLabel(surat.jumlahAyat)}
              </span>
              <span className="text-sm font-semibold text-green-700 transition-all duration-300 group-hover:translate-x-1 dark:text-green-300">
                {strings.readSurah}
              </span>
            </div>
          </Link>
        ))}
      </div>

      <Pagination
        basePath="/quran-apps"
        totalPage={totalPage}
        currentPage={halamanAktif}
        query={query ? { q: query } : undefined}
        labels={{
          nav: strings.paginationNav,
          first: strings.paginationFirst,
          prev: strings.paginationPrev,
          next: strings.paginationNext,
          last: strings.paginationLast,
        }}
      />
    </>
  );
}

export default function Page(props: PageProps<"/quran-apps">) {
  return (
    <main className="mx-auto w-full max-w-6xl grow px-4 pt-10 pb-16 sm:px-6">
      {/* `searchParams` & locale dari cookie adalah runtime API: dibaca
          di dalam <Suspense> agar shell tetap bisa di-prerender. */}
      <Suspense fallback={<SuratListFallback />}>
        <SuratList searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
