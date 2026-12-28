import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { getSuratList } from "@/lib/quran/api";
import {
  getJumlahAyatForText,
  juzKindForText,
} from "@/lib/quran/quran-text";
import {
  parseQuranTextId,
  QURAN_TEXT_COOKIE,
} from "@/lib/quran/text-choice";
import {
  countJuzAyat,
  getJuzSegments,
} from "@/lib/quran/juz";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/server";
import AyatSection from "@/components/quran/ayat-section";
import JuzJumpToAyat from "@/components/quran/juz-jump-to-ayat";
import LastReadTracker from "@/components/quran/last-read-tracker";

// Juz 30 memuat 37 surah (78–114) — request terjemahan terbanyak. Semua
// fetch dibungkus `'use cache'` mingguan (+ KV di Cloudflare), jadi
// invokasi hangat memakai 0 subrequest; invokasi dingin terburuk
// 37 (terjemahan) + 2 (nama surah) + 3 (daftar terjemahan) = 42,
// masih di bawah batas 50 subrequest paket gratis Workers.

/** Hanya string angka murni 1–30 yang diterima sebagai nomor juz. */
function parseJuz(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const n = Number.parseInt(raw, 10);
  return n >= 1 && n <= 30 ? n : null;
}

export function generateStaticParams(): { juz: string }[] {
  return Array.from({ length: 30 }, (_, i) => ({ juz: String(i + 1) }));
}

export async function generateMetadata({
  params,
}: PageProps<"/quran-apps/juz/[juz]">): Promise<Metadata> {
  const juz = parseJuz((await params).juz);
  if (juz === null) return { title: "Juz Tidak Ditemukan" };
  return {
    title: dictionaries.en.juzTitle(juz),
    description: dictionaries.en.juzListSubtitle,
  };
}

function JuzFallback() {
  return (
    <div aria-busy="true">
      <div className="h-44 animate-pulse rounded-[2rem] bg-green-200 dark:bg-neutral-800" />
      <div className="mt-6 space-y-4">
        {Array.from({ length: 3 }, (_, i) => (
          <div
            key={i}
            className="animate-pulse rounded-3xl border border-green-900/10 bg-white p-6 dark:border-white/10 dark:bg-neutral-900"
          >
            <div className="h-6 w-3/4 rounded-full bg-green-100 dark:bg-neutral-800" />
            <div className="mt-4 h-4 w-full rounded-full bg-green-100 dark:bg-neutral-800" />
            <div className="mt-2 h-4 w-2/3 rounded-full bg-green-100 dark:bg-neutral-800" />
          </div>
        ))}
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}

async function JuzContent({ juz }: { juz: number }) {
  const [daftarSurat, locale] = await Promise.all([
    getSuratList(),
    getLocale(),
  ]);
  const strings = dictionaries[locale];
  const cookieStore = await cookies();
  const textId = parseQuranTextId(cookieStore.get(QURAN_TEXT_COOKIE)?.value);
  const segments = getJuzSegments(juzKindForText(textId), juz, (n) =>
    getJumlahAyatForText(textId, n),
  );
  if (segments.length === 0) notFound();

  const first = daftarSurat[segments[0].nomorSurat - 1];
  const last = daftarSurat[segments[segments.length - 1].nomorSurat - 1];
  const totalAyat = countJuzAyat(segments);
  const prevJuz = juz > 1 ? juz - 1 : null;
  const nextJuz = juz < 30 ? juz + 1 : null;

  return (
    <>
      <LastReadTracker
        nomorSurat={segments[0].nomorSurat}
        namaLatin={first.namaLatin}
      />
      <Link
        href="/quran-apps?tab=juz"
        className="animate-fade-up inline-flex items-center gap-2 text-sm font-medium text-green-700 transition-all duration-300 hover:-translate-x-0.5 hover:text-green-900 dark:text-green-300 dark:hover:text-green-100"
      >
        {strings.detailBack}
      </Link>

      <header className="animate-fade-up mt-6 rounded-[2rem] bg-green-900 px-6 py-10 text-center text-white shadow-lg sm:px-10">
        <p className="text-xs font-semibold tracking-widest text-green-300 uppercase">
          {strings.juzRangeSummary(
            `${first.nomor}. ${first.namaLatin}`,
            `${last.nomor}. ${last.namaLatin}`,
          )}
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          {strings.juzTitle(juz)}
        </h1>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs font-medium">
          <span className="rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/20">
            {strings.versesLabel(totalAyat)}
          </span>
          <span className="rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/20">
            {strings.translationChip}
          </span>
          <span className="rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/20">
            {strings.uthmaniChip}
          </span>
        </div>
      </header>

      <JuzJumpToAyat
        ranges={segments.map((seg) => ({
          ...seg,
          namaLatin: daftarSurat[seg.nomorSurat - 1].namaLatin,
        }))}
      />

      <AyatSection ranges={segments} juzMode />

      <nav
        aria-label={strings.juzTitle(juz)}
        className="animate-fade-up mt-10 grid gap-3 sm:grid-cols-2"
        style={{ animationDelay: "140ms" }}
      >
        {prevJuz !== null ? (
          <Link
            href={`/quran-apps/juz/${prevJuz}`}
            className="group rounded-3xl border border-green-900/10 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-green-600/40 hover:shadow-md dark:border-white/10 dark:bg-neutral-900"
          >
            <span className="block text-xs font-semibold tracking-widest text-green-700 uppercase transition-transform duration-300 group-hover:-translate-x-0.5 dark:text-green-400">
              ← {strings.prevJuz}
            </span>
            <span className="mt-2 block font-semibold text-green-950 dark:text-white">
              {strings.juzTitle(prevJuz)}
            </span>
          </Link>
        ) : (
          <span aria-hidden="true" />
        )}
        {nextJuz !== null && (
          <Link
            href={`/quran-apps/juz/${nextJuz}`}
            className="group rounded-3xl border border-green-900/10 bg-white p-5 text-right shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-green-600/40 hover:shadow-md dark:border-white/10 dark:bg-neutral-900"
          >
            <span className="block text-xs font-semibold tracking-widest text-green-700 uppercase transition-transform duration-300 group-hover:translate-x-0.5 dark:text-green-400">
              {strings.nextJuz} →
            </span>
            <span className="mt-2 block font-semibold text-green-950 dark:text-white">
              {strings.juzTitle(nextJuz)}
            </span>
          </Link>
        )}
      </nav>
    </>
  );
}

export default async function BacaJuz({
  params,
}: PageProps<"/quran-apps/juz/[juz]">) {
  const juz = parseJuz((await params).juz);
  if (juz === null) notFound();

  return (
    <main className="mx-auto w-full max-w-4xl grow px-4 pt-8 pb-16 sm:px-6">
      {/* Locale & pilihan terjemahan dari cookie adalah runtime API:
          seluruh konten juz dibungkus <Suspense> (Cache Components). */}
      <Suspense fallback={<JuzFallback />}>
        <JuzContent juz={juz} />
      </Suspense>
    </main>
  );
}
