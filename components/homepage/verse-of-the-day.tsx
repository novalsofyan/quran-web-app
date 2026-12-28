import Link from "next/link";
import { connection } from "next/server";
import { getAyaTranslation, getSuratList } from "@/lib/quran/api";
import { cookies } from "next/headers";
import { QURAN_TEXT_FONTS } from "@/lib/quran/font";
import { getAyatText } from "@/lib/quran/quran-text";
import {
  parseQuranTextId,
  QURAN_TEXT_COOKIE,
} from "@/lib/quran/text-choice";
import {
  getPositionByGlobalIndex,
  getTotalAyat,
} from "@/lib/quran/uthmani";
import {
  DEFAULT_TRANSLATION_BY_LOCALE,
  type Locale,
  type UIStrings,
} from "@/lib/i18n/dictionaries";

function todayGlobalIndex(totalAyat: number): number {
  const daysSinceEpoch = Math.floor(Date.now() / 86_400_000);
  return (daysSinceEpoch * 7919) % totalAyat;
}

/**
 * "Ayat Hari Ini": satu ayat deterministik per hari (indeks global dari
 * tanggal, tersebar dengan pengali prima), di-fetch dari endpoint
 * `/translation/aya/{key}/{sura}/{aya}` QuranEnc. Server Component.
 */
export default async function VerseOfTheDay({
  locale,
  strings,
}: {
  locale: Locale;
  strings: UIStrings;
}) {
  // Tanggal hari ini adalah nilai runtime: await connection() dulu (di dalam
  // boundary <Suspense> halaman beranda) agar bacaan Date.now() terjadi saat
  // request, bukan saat prerender — lihat docs pesan
  // blocking-prerender-current-time di node_modules/next/dist/docs/.
  await connection();
  const totalAyat = getTotalAyat();
  const globalIndex = todayGlobalIndex(totalAyat);
  const position = getPositionByGlobalIndex(globalIndex);
  if (!position) return null;

  const { nomorSurat, nomorAyat } = position;
  const translationKey = DEFAULT_TRANSLATION_BY_LOCALE[locale];
  let aya = await getAyaTranslation(translationKey, nomorSurat, nomorAyat);
  if (!aya && translationKey !== DEFAULT_TRANSLATION_BY_LOCALE.en) {
    aya = await getAyaTranslation(
      DEFAULT_TRANSLATION_BY_LOCALE.en,
      nomorSurat,
      nomorAyat,
    );
  }
  const daftarSurat = await getSuratList();
  if (!aya) return null;

  const surat = daftarSurat[nomorSurat - 1];
  if (!surat) return null;

  const cookieStore = await cookies();
  const textId = parseQuranTextId(cookieStore.get(QURAN_TEXT_COOKIE)?.value);

  return (
    <section
      aria-label={strings.verseOfDayTitle}
      className="animate-fade-up mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6"
    >
      <div className="rounded-3xl border border-green-900/10 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-neutral-900">
        <p className="text-xs font-semibold tracking-widest text-green-700 uppercase dark:text-green-400">
          {strings.verseOfDayTitle}
        </p>
        <p
          className={`${QURAN_TEXT_FONTS[textId].className} ayat-text-sm mt-4 text-right leading-[2.1] text-green-950 antialiased dark:text-green-50`}
          dir="rtl"
          lang="ar"
        >
          {getAyatText(textId, nomorSurat, nomorAyat) ?? aya.arabic_text}
        </p>
        <p className="mt-4 leading-relaxed text-neutral-700 dark:text-neutral-200">
          {aya.translation}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-semibold text-green-900 dark:text-green-200">
            QS. {surat.namaLatin} ({nomorSurat}): {nomorAyat}
          </span>
          <Link
            href={`/quran-apps/${nomorSurat}#ayat-${nomorAyat}`}
            className="text-sm font-semibold text-green-700 transition-all duration-300 hover:-translate-x-0.5 hover:text-green-900 dark:text-green-300 dark:hover:text-green-100"
          >
            {strings.verseOfDayRead}
          </Link>
        </div>
      </div>
    </section>
  );
}
