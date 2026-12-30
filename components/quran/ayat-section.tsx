import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getSuratDetail, getTranslations } from "@/lib/quran/api";
import { fontQuran, QURAN_TEXT_FONTS } from "@/lib/quran/font";
import {
  parseQuranTextId,
  QURAN_TEXT_COOKIE,
} from "@/lib/quran/text-choice";
import {
  TRANSLATION_COOKIE,
  TRANSLATION_LABELS_BY_LOCALE,
} from "@/lib/quran/translation";
import {
  DEFAULT_TRANSLATION_BY_LOCALE,
  dictionaries,
} from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/server";
import AyatCard from "./ayat-card";
import AyatActions from "./ayat-actions";
import TajwidLegend from "./tajwid-legend";
import TajwidAyatText from "./tajwid-ayat-text";
import {
  isTajwidActive,
  TAJWID_COOKIE,
  TAJWID_COOKIE_ON,
} from "@/lib/quran/tajwid-feature";
import {
  getAyatTajwidLawIndexes,
  getAyatTajwidSegments,
} from "@/lib/quran/tajwid";
import { TAJWID_LAWS } from "@/lib/quran/tajwid-colors";
import { getTajwidLawContent, TAJWID_LAW_CONTENT } from "@/lib/quran/tajwid-content";
import { getUthmaniText } from "@/lib/quran/uthmani";
import type { JuzSegment } from "@/lib/quran/juz";

interface AyatSectionProps {
  /** Rentang ayat per surah (halaman surah: satu rentang penuh). */
  ranges: JuzSegment[];
  /** Mode juz: pemisah antar-surah + id ayat berawalan surah. */
  juzMode?: boolean;
}

/**
 * Daftar ayat Server Component bersama untuk halaman surah & juz: pilihan
 * terjemahan dari cookie, teks Arab dari sumber teks server, lalu per ayat
 * AyatCard + AyatActions (salin/bagikan/bookmark/koreksi, terakhir dibaca).
 * Dipakai di dalam <Suspense> oleh halaman pemanggil (Cache Components).
 */
export default async function AyatSection({
  ranges,
  juzMode = false,
}: AyatSectionProps) {
  const [translations, locale] = await Promise.all([
    getTranslations(),
    getLocale(),
  ]);
  const strings = dictionaries[locale];

  const cookieStore = await cookies();
  const cookieKey = cookieStore.get(TRANSLATION_COOKIE)?.value;
  const textId = parseQuranTextId(
    cookieStore.get(QURAN_TEXT_COOKIE)?.value,
  );
  const ayatFont = QURAN_TEXT_FONTS[textId];
  // Cookie tajwid=1 hanya ditulis bila toggle menyala DAN peringatan ALPHA
  // sudah disetujui (panel settings / import backup).
  const tajwidCookieOn =
    cookieStore.get(TAJWID_COOKIE)?.value === TAJWID_COOKIE_ON;
  const tajwidOn = isTajwidActive({
    settingOn: tajwidCookieOn,
    warningAccepted: tajwidCookieOn,
    textId,
  });
  const tajwidUnavailableNote =
    !tajwidOn &&
    tajwidCookieOn &&
    textId !== "uthmani" &&
    isTajwidActive({
      settingOn: true,
      warningAccepted: true,
      textId: "uthmani",
    });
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

  // Subrequest Cloudflare dibatasi per invokasi (30 juz dipakai bertahap):
  // halaman juz = satu request terjemahan per surah dalam juz (maks. 37
  // surah pada juz 30) + daftar nama/terjemahan yang ter-cache `'use cache'`
  // mingguan (hangat: 0 subrequest; dingin: maks. 37+2+3=42 < 50).
  const details = await Promise.all(
    ranges.map(async (range) => {
      const surat =
        (await getSuratDetail(range.nomorSurat, selected.key, textId)) ??
        (await getSuratDetail(
          range.nomorSurat,
          DEFAULT_TRANSLATION_BY_LOCALE[locale],
          textId,
        ));
      if (!surat) notFound();
      return {
        ...range,
        surat,
        ayat: surat.ayat.filter(
          (a) => a.nomorAyat >= range.fromAyat && a.nomorAyat <= range.toAyat,
        ),
      };
    }),
  );

  const tajwidLawNamesFor = (nomorSurat: number, nomorAyat: number): string[] =>
    getAyatTajwidLawIndexes(nomorSurat, nomorAyat)
      .map((lawIndex) => {
        const law = TAJWID_LAWS[lawIndex];
        if (!law) return "";
        return getTajwidLawContent(law.id)?.name[locale] ?? "";
      })
      .filter(Boolean);

  return (
    <>
      <p className="animate-fade-up mt-4 text-sm text-neutral-500 dark:text-neutral-400">
        {strings.activeTranslation}:{" "}
        <span className="font-semibold text-green-800 dark:text-green-300">
          {TRANSLATION_LABELS_BY_LOCALE[locale][selected.key] ??
            selected.title}
        </span>{" "}
        — {strings.changeTranslationHint}
      </p>

      {tajwidOn && (
        <>
          <TajwidLegend
            strings={strings}
            locale={locale}
            fontClassName={fontQuran.className}
            examples={Object.fromEntries(
              TAJWID_LAW_CONTENT.map((content) => {
                const text =
                  getUthmaniText(content.example.surah, content.example.ayat) ??
                  "";
                return [
                  content.id,
                  {
                    text,
                    segments: text
                      ? getAyatTajwidSegments(
                          content.example.surah,
                          content.example.ayat,
                          text,
                        )
                      : [],
                  },
                ];
              }),
            )}
          />
          <p className="animate-fade-up mt-3 text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
            {strings.tajwidTapHint}
          </p>
        </>
      )}
      {tajwidUnavailableNote && (
        <p
          role="note"
          className="animate-fade-up mt-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-2xl border border-green-900/20 bg-green-50 px-5 py-4 text-sm leading-relaxed text-neutral-700 dark:border-white/15 dark:bg-neutral-800 dark:text-neutral-200"
        >
          <span className="inline-flex shrink-0 items-center rounded-full bg-amber-600 px-2.5 py-1 text-xs font-bold tracking-wide text-white">
            {strings.tajwidAlphaBadge}
          </span>
          <span className="min-w-0">{" "}{strings.tajwidUnavailable}</span>
        </p>
      )}

      {details.map((detail, detailIndex) => (
        <section
          key={detail.nomorSurat}
          aria-label={`${detail.surat.namaLatin} (${detail.nomorSurat})`}
          className={
            juzMode ? (detailIndex > 0 ? "mt-12" : "mt-8") : undefined
          }
        >
          {juzMode && (
            <div className="animate-fade-up mb-4 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-green-900 px-5 py-4 text-white shadow-sm">
              <div className="min-w-0">
                <h2 className="text-lg font-bold tracking-tight">
                  <Link
                    href={`/quran-apps/${detail.nomorSurat}`}
                    className="rounded-md focus-visible:ring-2 focus-visible:ring-green-300 focus-visible:outline-none"
                  >
                    {detail.nomorSurat}. {detail.surat.namaLatin}
                  </Link>
                </h2>
                <p className="mt-1 text-xs text-green-100">
                  {strings.juzSurahRange(detail.fromAyat, detail.toAyat)}
                </p>
              </div>
              <span
                className={`${fontQuran.className} text-2xl leading-snug`}
                lang="ar"
                dir="rtl"
              >
                {detail.surat.namaArab}
              </span>
            </div>
          )}

          <ol
            className="animate-fade-up mt-8 space-y-4"
            style={{ animationDelay: "80ms" }}
          >
            {detail.ayat.map((ayat) => (
              <AyatCard
                key={ayat.nomorAyat}
                nomorSurat={detail.surat.nomor}
                nomorAyat={ayat.nomorAyat}
                id={
                  juzMode
                    ? `ayat-${detail.surat.nomor}-${ayat.nomorAyat}`
                    : undefined
                }
              >
                <div className="flex items-start gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-700 text-sm font-bold text-white shadow-sm">
                    {ayat.nomorAyat}
                  </span>
                  <p
                    className={`${ayatFont.className} ayat-text min-w-0 flex-grow text-right leading-[2.15] text-green-950 antialiased sm:leading-[2.2] dark:text-green-50`}
                    dir="rtl"
                    lang="ar"
                  >
                    {tajwidOn ? (
                      <TajwidAyatText
                        segments={getAyatTajwidSegments(
                          detail.surat.nomor,
                          ayat.nomorAyat,
                          ayat.teksArab,
                        )}
                        nomorSurat={detail.surat.nomor}
                        namaLatin={detail.surat.namaLatin}
                        nomorAyat={ayat.nomorAyat}
                        fontClassName={ayatFont.className}
                      />
                    ) : (
                      ayat.teksArab
                    )}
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
                  nomorSurat={detail.surat.nomor}
                  namaLatin={detail.surat.namaLatin}
                  nomorAyat={ayat.nomorAyat}
                  teksArab={ayat.teksArab}
                  teksIndonesia={ayat.teksIndonesia}
                  translationKey={selected.key}
                  tajwidLawNames={
                    tajwidOn
                      ? tajwidLawNamesFor(detail.surat.nomor, ayat.nomorAyat)
                      : []
                  }
                />
              </AyatCard>
            ))}
          </ol>
        </section>
      ))}
    </>
  );
}
