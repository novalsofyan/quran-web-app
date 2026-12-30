import { Suspense } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { getOfflineSurahMetas } from "@/lib/quran/api";
import { fontQuran } from "@/lib/quran/font";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/server";
import { matchesSurahQuery } from "@/lib/quran/search-normalize";
import {
  parseQuranTextId,
  QURAN_TEXT_COOKIE,
} from "@/lib/quran/text-choice";
import {
  parseReadingMode,
  READING_MODE_COOKIE,
  type ReadingMode,
} from "@/lib/quran/reading-mode";
import SurahListClient from "@/components/quran/surah-list-client";

export async function generateMetadata(): Promise<Metadata> {
  return { title: dictionaries[await getLocale()].listTitle };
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
  // Tab hanya "juz" | "surah". Bila ?tab= tidak ada, pakai preferensi
  // terakhir pengguna (cookie) — client lalu meneruskan pengelolaan
  // tab/pencarian/paginasi dari pengaturan lokal & JSON paket.
  const cookieStore = await cookies();
  const explicitTab: ReadingMode | null =
    tab === "juz" || tab === "surah" ? tab : null;
  const preferredTab = parseReadingMode(
    cookieStore.get(READING_MODE_COOKIE)?.value,
  );
  const initialTab: ReadingMode = explicitTab ?? preferredTab;
  const textId = parseQuranTextId(cookieStore.get(QURAN_TEXT_COOKIE)?.value);
  const [meta, locale] = await Promise.all([
    getOfflineSurahMetas(),
    getLocale(),
  ]);

  const query = (typeof q === "string" ? q.trim() : "").slice(0, 100);
  const hasilPencarian = query
    ? meta.filter((surat) => matchesSurahQuery(query, surat))
    : meta;
  const totalPage = Math.max(1, Math.ceil(hasilPencarian.length / PAGE_SIZE));
  const requestedPage = Number.parseInt(
    typeof page === "string" ? page : "1",
    10,
  );
  const initialPage = Number.isNaN(requestedPage)
    ? 1
    : Math.min(Math.max(requestedPage, 1), totalPage);

  return (
    <SurahListClient
      initialMeta={meta}
      initialLocale={locale}
      initialTab={initialTab}
      initialTabFromUrl={explicitTab !== null}
      initialQuery={query}
      initialPage={initialPage}
      initialTextId={textId}
      arabicNameFontClass={fontQuran.className}
    />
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
