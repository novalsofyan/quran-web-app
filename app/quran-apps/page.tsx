import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getSuratList } from "@/lib/quran/api";
import { fontQuran } from "@/lib/quran/font";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/server";
import LastReadCard from "@/components/quran/last-read-card";
import Pagination from "@/components/ui/pagination";
import { matchesSurahQuery } from "@/lib/quran/search-normalize";
import { cookies } from "next/headers";
import { countJuzAyat, getJuzSegments } from "@/lib/quran/juz";
import {
  getJumlahAyatForText,
  juzKindForText,
} from "@/lib/quran/quran-text";
import {
  parseQuranTextId,
  QURAN_TEXT_COOKIE,
} from "@/lib/quran/text-choice";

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
  searchParams: Promise<{
    page?: string | string[];
    q?: string | string[];
    tab?: string | string[];
  }>;
}) {
  const { page, q, tab } = await searchParams;
  // Tab hanya "juz" | "surah" (default). Parameter q/page hanya dipakai
  // tab Surah; tab Juz tidak membawa keduanya.
  const activeTab = tab === "juz" ? "juz" : "surah";
  const cookieStore = await cookies();
  const textId = parseQuranTextId(cookieStore.get(QURAN_TEXT_COOKIE)?.value);
  const juzKind = juzKindForText(textId);
  const [daftarSurat, locale] = await Promise.all([getSuratList(), getLocale()]);
  const strings = dictionaries[locale];

  // Pencarian sura (?q=) longgar: nama Latin/Arab ternormalisasi (tanpa
  // harakat/diakritik/apostrof/tanda hubung, artikel opsional) atau nomor.
  const query = (typeof q === "string" ? q.trim() : "").slice(0, 100);
  const hasilPencarian = query
    ? daftarSurat.filter((surat) => matchesSurahQuery(query, surat))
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

      <nav
        aria-label={strings.listTitle}
        className="animate-fade-up mt-8 inline-flex rounded-full border border-green-900/15 bg-white p-1 shadow-sm dark:border-white/15 dark:bg-neutral-900"
        style={{ animationDelay: "60ms" }}
      >
        <Link
          href="/quran-apps?tab=surah"
          aria-current={activeTab === "surah" ? "page" : undefined}
          className={`rounded-full px-5 py-2 text-sm font-semibold transition-all duration-300 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none ${
            activeTab === "surah"
              ? "bg-green-700 text-white shadow-sm"
              : "text-green-900 hover:bg-green-50 dark:text-green-200 dark:hover:bg-neutral-800"
          }`}
        >
          {strings.tabSurah}
        </Link>
        <Link
          href="/quran-apps?tab=juz"
          aria-current={activeTab === "juz" ? "page" : undefined}
          className={`rounded-full px-5 py-2 text-sm font-semibold transition-all duration-300 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none ${
            activeTab === "juz"
              ? "bg-green-700 text-white shadow-sm"
              : "text-green-900 hover:bg-green-50 dark:text-green-200 dark:hover:bg-neutral-800"
          }`}
        >
          {strings.tabJuz}
        </Link>
      </nav>

      {activeTab === "juz" ? (
        <>
          <p className="animate-fade-up mt-6 max-w-2xl text-base leading-relaxed text-neutral-600 dark:text-neutral-300">
            {strings.juzListSubtitle}
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 30 }, (_, i) => i + 1).map((juz, index) => {
              const segments = getJuzSegments(juzKind, juz, (n) =>
                getJumlahAyatForText(textId, n),
              );
              const first = daftarSurat[segments[0].nomorSurat - 1];
              const last =
                daftarSurat[segments[segments.length - 1].nomorSurat - 1];
              return (
                <Link
                  key={juz}
                  href={`/quran-apps/juz/${juz}`}
                  className="animate-fade-up group flex flex-col rounded-3xl border border-green-900/10 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-green-600/40 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none dark:border-white/10 dark:bg-neutral-900 dark:hover:border-green-500/50"
                  style={{ animationDelay: `${Math.min(index, 11) * 50}ms` }}
                >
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
                </Link>
              );
            })}
          </div>
        </>
      ) : (
        <>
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
        query={{ tab: "surah", ...(query ? { q: query } : {}) }}
        labels={{
          nav: strings.paginationNav,
          first: strings.paginationFirst,
          prev: strings.paginationPrev,
          next: strings.paginationNext,
          last: strings.paginationLast,
        }}
      />
        </>
      )}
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
