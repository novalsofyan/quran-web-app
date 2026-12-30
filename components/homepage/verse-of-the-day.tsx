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
} from "@/lib/i18n/dictionaries";
import VerseOfTheDayClient from "./verse-of-the-day-client";

function todayGlobalIndex(totalAyat: number): number {
  const daysSinceEpoch = Math.floor(Date.now() / 86_400_000);
  return (daysSinceEpoch * 7919) % totalAyat;
}

/**
 * "Ayat Hari Ini": satu ayat deterministik per hari (indeks global dari
 * tanggal, tersebar dengan pengali prima), di-fetch dari endpoint
 * `/translation/aya/{key}/{sura}/{aya}` QuranEnc. Server Component yang
 * menyiapkan data awal, lalu tampilan diserahkan ke client agar ayat
 * yang sama bisa dihitung ulang dari paket offline saat mode pesawat.
 */
export default async function VerseOfTheDay({
  locale,
}: {
  locale: Locale;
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
    <VerseOfTheDayClient
      initialLocale={locale}
      initial={{
        nomorSurat,
        nomorAyat,
        namaLatin: surat.namaLatin,
        translation: aya.translation,
        arabicText: getAyatText(textId, nomorSurat, nomorAyat) ?? aya.arabic_text,
        textId,
      }}
      fontClassNames={{
        uthmani: QURAN_TEXT_FONTS.uthmani.className,
        msi: QURAN_TEXT_FONTS.msi.className,
        indopak: QURAN_TEXT_FONTS.indopak.className,
      }}
    />
  );
}
