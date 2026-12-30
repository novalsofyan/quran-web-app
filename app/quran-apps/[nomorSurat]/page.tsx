import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getOfflineSurahMetas, getTranslations } from "@/lib/quran/api";
import { QURAN_TEXT_FONTS } from "@/lib/quran/font";
import type { QuranTextId } from "@/lib/quran/text-choice";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/server";
import AyatSection from "@/components/quran/ayat-section";
import Reader from "@/components/quran/reader";
import { parseQuranTextId, QURAN_TEXT_COOKIE } from "@/lib/quran/text-choice";
import { cookies } from "next/headers";

/** Hanya string angka murni yang diterima sebagai nomor surat. */
function parseNomorSurat(raw: string): number | null {
  return /^\d+$/.test(raw) ? Number.parseInt(raw, 10) : null;
}

export async function generateStaticParams(): Promise<
  { nomorSurat: string }[]
> {
  const daftarSurat = await getOfflineSurahMetas();
  return daftarSurat.map((surat) => ({
    nomorSurat: String(surat.nomor),
  }));
}

export async function generateMetadata({
  params,
}: PageProps<"/quran-apps/[nomorSurat]">): Promise<Metadata> {
  const strings = dictionaries[await getLocale()];
  const nomor = parseNomorSurat((await params).nomorSurat);
  if (nomor === null) return { title: strings.notFoundTitle };

  const daftarSurat = await getOfflineSurahMetas();
  const surat = daftarSurat[nomor - 1];
  if (!surat) return { title: strings.notFoundTitle };

  return {
    title: surat.namaLatin,
    description: strings.metadataSurahDescription(
      surat.namaLatin,
      surat.jumlahAyatByText.uthmani,
    ),
  };
}

function fontsClassNames(): Record<QuranTextId, string> {
  return {
    uthmani: QURAN_TEXT_FONTS.uthmani.className,
    msi: QURAN_TEXT_FONTS.msi.className,
    indopak: QURAN_TEXT_FONTS.indopak.className,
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

async function SurahContent({
  params,
}: {
  params: PageProps<"/quran-apps/[nomorSurat]">["params"];
}) {
  // `params` dibaca DI DALAM <Suspense> agar tidak memicu insight
  // "URL data outside of Suspense" (instant-shell-url-data).
  const nomorSurat = parseNomorSurat((await params).nomorSurat);
  if (nomorSurat === null) notFound();

  const [meta, locale, translations] = await Promise.all([
    getOfflineSurahMetas(),
    getLocale(),
    getTranslations(),
  ]);
  const surat = meta[nomorSurat - 1];
  if (!surat) notFound();

  const cookieStore = await cookies();
  const textId = parseQuranTextId(cookieStore.get(QURAN_TEXT_COOKIE)?.value);
  const fullRanges = [
    {
      nomorSurat: surat.nomor,
      fromAyat: 1,
      toAyat: surat.jumlahAyatByText[textId],
    },
  ];

  return (
    <>
      <Reader
        mode="surah"
        nomorSurat={surat.nomor}
        ranges={fullRanges}
        meta={meta}
        translations={translations}
        initialLocale={locale}
        fonts={fontsClassNames()}
        serverAyat={
          <AyatSection
            ranges={[
              {
                nomorSurat: surat.nomor,
                fromAyat: 1,
                toAyat: surat.jumlahAyatByText.uthmani,
              },
            ]}
          />
        }
      />
    </>
  );
}

export default function BacaSurat({
  params,
}: PageProps<"/quran-apps/[nomorSurat]">) {
  return (
    <main className="mx-auto w-full max-w-4xl grow px-4 pt-8 pb-16 sm:px-6">
      {/* `params`, locale & pilihan terjemahan/teks dari cookie adalah
          runtime API: seluruh konten surat dibungkus <Suspense> agar shell
          halaman tetap ter-prerender (Cache Components), dan `params` baru
          dibaca di dalam SurahContent. */}
      <Suspense fallback={<SurahContentFallback />}>
        <SurahContent params={params} />
      </Suspense>
    </main>
  );
}
