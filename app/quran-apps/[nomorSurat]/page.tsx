import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSuratList } from "@/lib/quran/api";
import { fontQuran } from "@/lib/quran/font";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/server";
import LastReadTracker from "@/components/quran/last-read-tracker";
import AyatSection from "@/components/quran/ayat-section";
import JumpToAyat from "@/components/quran/jump-to-ayat";

/** Hanya string angka murni yang diterima sebagai nomor surat. */
function parseNomorSurat(raw: string): number | null {
  return /^\d+$/.test(raw) ? Number.parseInt(raw, 10) : null;
}

export async function generateStaticParams(): Promise<
  { nomorSurat: string }[]
> {
  const daftarSurat = await getSuratList();
  return daftarSurat.map((surat) => ({
    nomorSurat: String(surat.nomor),
  }));
}

export async function generateMetadata({
  params,
}: PageProps<"/quran-apps/[nomorSurat]">): Promise<Metadata> {
  const nomor = parseNomorSurat((await params).nomorSurat);
  if (nomor === null) return { title: "Surat Tidak Ditemukan" };

  const daftarSurat = await getSuratList();
  const surat = daftarSurat[nomor - 1];
  if (!surat) return { title: "Surat Tidak Ditemukan" };

  return {
    title: surat.namaLatin,
    description: dictionaries.en.metadataSurahDescription(
      surat.namaLatin,
      surat.jumlahAyat,
    ),
  };
}

function SurahContentFallback() {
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

async function SurahContent({ nomorSurat }: { nomorSurat: number }) {
  const [daftarSurat, locale] = await Promise.all([
    getSuratList(),
    getLocale(),
  ]);
  const strings = dictionaries[locale];
  const surat = daftarSurat[nomorSurat - 1];
  if (!surat) notFound();

  const suratSebelumnya = daftarSurat[nomorSurat - 2];
  const suratSelanjutnya = daftarSurat[nomorSurat];

  return (
    <>
      <LastReadTracker nomorSurat={surat.nomor} namaLatin={surat.namaLatin} />
      <Link
        href="/quran-apps?page=1"
        className="animate-fade-up inline-flex items-center gap-2 text-sm font-medium text-green-700 transition-all duration-300 hover:-translate-x-0.5 hover:text-green-900 dark:text-green-300 dark:hover:text-green-100"
      >
        {strings.detailBack}
      </Link>

      <header className="animate-fade-up mt-6 rounded-[2rem] bg-green-900 px-6 py-10 text-center text-white shadow-lg sm:px-10">
        <p className="text-xs font-semibold tracking-widest text-green-300 uppercase">
          {strings.surahNumber(surat.nomor)}
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          {surat.namaLatin}
        </h1>
        <p
          className={`${fontQuran.className} mt-4 text-4xl leading-relaxed sm:text-5xl`}
          lang="ar"
          dir="rtl"
        >
          {surat.namaArab}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs font-medium">
          <span className="rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/20">
            {strings.versesLabel(surat.jumlahAyat)}
          </span>
          <span className="rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/20">
            {strings.translationChip}
          </span>
          <span className="rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/20">
            {strings.uthmaniChip}
          </span>
        </div>
      </header>

      <JumpToAyat jumlahAyat={surat.jumlahAyat} />

      <AyatSection
          ranges={[
            {
              nomorSurat: surat.nomor,
              fromAyat: 1,
              toAyat: surat.jumlahAyat,
            },
          ]}
        />

      <nav
        aria-label="Navigasi antar surat"
        className="animate-fade-up mt-10 grid gap-3 sm:grid-cols-2"
        style={{ animationDelay: "140ms" }}
      >
        {suratSebelumnya ? (
          <Link
            href={`/quran-apps/${suratSebelumnya.nomor}`}
            className="group rounded-3xl border border-green-900/10 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-green-600/40 hover:shadow-md dark:border-white/10 dark:bg-neutral-900"
          >
            <span className="block text-xs font-semibold tracking-widest text-green-700 uppercase transition-transform duration-300 group-hover:-translate-x-0.5 dark:text-green-400">
              ← {strings.prevSurah}
            </span>
            <span className="mt-2 block font-semibold text-green-950 dark:text-white">
              {suratSebelumnya.nomor}. {suratSebelumnya.namaLatin}
            </span>
          </Link>
        ) : (
          <span aria-hidden="true" />
        )}
        {suratSelanjutnya && (
          <Link
            href={`/quran-apps/${suratSelanjutnya.nomor}`}
            className="group rounded-3xl border border-green-900/10 bg-white p-5 text-right shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-green-600/40 hover:shadow-md dark:border-white/10 dark:bg-neutral-900"
          >
            <span className="block text-xs font-semibold tracking-widest text-green-700 uppercase transition-transform duration-300 group-hover:translate-x-0.5 dark:text-green-400">
              {strings.nextSurah} →
            </span>
            <span className="mt-2 block font-semibold text-green-950 dark:text-white">
              {suratSelanjutnya.nomor}. {suratSelanjutnya.namaLatin}
            </span>
          </Link>
        )}
      </nav>
    </>
  );
}

export default async function BacaSurat({
  params,
}: PageProps<"/quran-apps/[nomorSurat]">) {
  const nomor = parseNomorSurat((await params).nomorSurat);
  if (nomor === null) notFound();

  return (
    <main className="mx-auto w-full max-w-4xl grow px-4 pt-8 pb-16 sm:px-6">
      {/* Locale & pilihan terjemahan dari cookie adalah runtime API:
          seluruh konten surat dibungkus <Suspense> agar shell halaman
          tetap ter-prerender (Cache Components). */}
      <Suspense fallback={<SurahContentFallback />}>
        <SurahContent nomorSurat={nomor} />
      </Suspense>
    </main>
  );
}
