import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { getOfflineSurahMetas, getTranslations } from "@/lib/quran/api";
import { QURAN_TEXT_FONTS } from "@/lib/quran/font";
import {
  getJumlahAyatForText,
  juzKindForText,
} from "@/lib/quran/quran-text";
import {
  parseQuranTextId,
  QURAN_TEXT_COOKIE,
  type QuranTextId,
} from "@/lib/quran/text-choice";
import { getJuzSegments } from "@/lib/quran/juz";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/server";
import AyatSection from "@/components/quran/ayat-section";
import Reader from "@/components/quran/reader";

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
  const strings = dictionaries[await getLocale()];
  const juz = parseJuz((await params).juz);
  if (juz === null) return { title: strings.notFoundTitle };
  return {
    title: strings.juzTitle(juz),
    description: strings.juzListSubtitle,
  };
}

function fontsClassNames(): Record<QuranTextId, string> {
  return {
    uthmani: QURAN_TEXT_FONTS.uthmani.className,
    msi: QURAN_TEXT_FONTS.msi.className,
    indopak: QURAN_TEXT_FONTS.indopak.className,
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

async function JuzContent({
  params,
}: {
  params: PageProps<"/quran-apps/juz/[juz]">["params"];
}) {
  // `params` dibaca DI DALAM <Suspense> agar tidak memicu insight
  // "URL data outside of Suspense" (instant-shell-url-data).
  const juz = parseJuz((await params).juz);
  if (juz === null) notFound();

  const [meta, locale, translations] = await Promise.all([
    getOfflineSurahMetas(),
    getLocale(),
    getTranslations(),
  ]);
  const cookieStore = await cookies();
  const textId = parseQuranTextId(cookieStore.get(QURAN_TEXT_COOKIE)?.value);
  const segments = getJuzSegments(juzKindForText(textId), juz, (n) =>
    getJumlahAyatForText(textId, n),
  );
  if (segments.length === 0) notFound();

  return (
    <>
      <Reader
        mode="juz"
        juz={juz}
        ranges={segments}
        meta={meta}
        translations={translations}
        initialLocale={locale}
        fonts={fontsClassNames()}
        serverAyat={<AyatSection ranges={segments} juzMode />}
      />
    </>
  );
}

export default function BacaJuz({
  params,
}: PageProps<"/quran-apps/juz/[juz]">) {
  return (
    <main className="mx-auto w-full max-w-4xl grow px-4 pt-8 pb-16 sm:px-6">
      {/* `params`, locale & pilihan terjemahan/teks dari cookie adalah
          runtime API: seluruh konten juz dibungkus <Suspense> (Cache
          Components) dan `params` baru dibaca di dalam JuzContent. */}
      <Suspense fallback={<JuzFallback />}>
        <JuzContent params={params} />
      </Suspense>
    </main>
  );
}
