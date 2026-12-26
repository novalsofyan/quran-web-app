import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getSuratDetail, getSuratList, getTranslations } from "@/lib/quran/api";
import { fontQuran } from "@/lib/quran/font";
import {
  TRANSLATION_COOKIE,
  TRANSLATION_LABELS_BY_LOCALE,
} from "@/lib/quran/translation";
import {
  DEFAULT_TRANSLATION_BY_LOCALE,
  dictionaries,
} from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/server";
import LastReadTracker from "@/components/quran/last-read-tracker";
import AyatActions from "@/components/quran/ayat-actions";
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

async function AyatSection({ nomorSurat }: { nomorSurat: number }) {
  const [translations, locale] = await Promise.all([
    getTranslations(),
    getLocale(),
  ]);
  const strings = dictionaries[locale];

  // Pilihan terjemahan hanya dari bahasa antarmuka yang aktif.
  const cookieStore = await cookies();
  const cookieKey = cookieStore.get(TRANSLATION_COOKIE)?.value;
  const inLocale = translations.filter(
    (translation) => translation.languageIsoCode === locale,
  );
  const selected =
    inLocale.find((translation) => translation.key === cookieKey) ??
    inLocale.find(
      (translation) =>
        translation.key === DEFAULT_TRANSLATION_BY_LOCALE[locale],
    ) ??
    inLocale[0] ??
    translations[0];

  const surat =
    (await getSuratDetail(nomorSurat, selected.key)) ??
    (await getSuratDetail(nomorSurat, DEFAULT_TRANSLATION_BY_LOCALE[locale]));
  if (!surat) notFound();

  return (
    <>
      <p className="mt-4 text-sm text-neutral-500 dark:text-neutral-400">
        {strings.activeTranslation}:{" "}
        <span className="font-semibold text-green-800 dark:text-green-300">
          {TRANSLATION_LABELS_BY_LOCALE[locale][selected.key] ??
            selected.title}
        </span>{" "}
        — {strings.changeTranslationHint}
      </p>

      <ol className="mt-8 space-y-4">
        {surat.ayat.map((ayat) => (
          <li
            key={ayat.nomorAyat}
            id={`ayat-${ayat.nomorAyat}`}
            data-ayat={ayat.nomorAyat}
            tabIndex={-1}
            className="scroll-mt-28 rounded-3xl border border-green-900/10 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-green-600/40 hover:shadow-md dark:border-white/10 dark:bg-neutral-900 dark:hover:border-green-500/50"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-700 text-sm font-bold text-white shadow-sm">
                {ayat.nomorAyat}
              </span>
              <p
                className={`${fontQuran.className} ayat-text flex-grow text-right leading-[2.15] text-green-950 antialiased sm:leading-[2.2] dark:text-green-50`}
                dir="rtl"
                lang="ar"
              >
                {ayat.teksArab}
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
                {ayat.teksIndonesia}
              </p>
              {ayat.footnotes.trim() && (
                <p className="mt-3 text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
                  <span className="font-semibold text-green-800 dark:text-green-300">
                    {strings.notesLabel}:
                  </span>{" "}
                  {ayat.footnotes}
                </p>
              )}
            </div>
            <AyatActions
              nomorSurat={surat.nomor}
              namaLatin={surat.namaLatin}
              nomorAyat={ayat.nomorAyat}
              teksArab={ayat.teksArab}
              teksIndonesia={ayat.teksIndonesia}
              translationKey={selected.key}
            />
          </li>
        ))}
      </ol>
    </>
  );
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
        className="inline-flex items-center gap-2 text-sm font-medium text-green-700 transition-all duration-300 hover:-translate-x-0.5 hover:text-green-900 dark:text-green-300 dark:hover:text-green-100"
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

      <AyatSection nomorSurat={surat.nomor} />

      <nav
        aria-label="Navigasi antar surat"
        className="mt-10 grid gap-3 sm:grid-cols-2"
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
