"use client";

import type { AyatTextSegment } from "@/lib/quran/tajwid-segments";
import {
  TAJWID_COLOR_CLASSES,
  TAJWID_SWATCH_CLASSES,
  tajwidLawIndex,
} from "@/lib/quran/tajwid-colors";
import {
  groupTajwidContentByColor,
  TAJWID_COLOR_LABELS,
} from "@/lib/quran/tajwid-content";
import type { Locale, UIStrings } from "@/lib/i18n/dictionaries";

/**
 * Legenda tajwid warna ALPHA. Bisa dibuka/tutup lewat <details> (default
 * tertutup). Label ALPHA dan "Belum diperiksa guru" ada di <summary> sehingga
 * tetap terlihat saat tertutup. Dikelompokkan per warna; tiap hukum memuat
 * pengertian, cara baca, dan satu contoh ayat (teks Uthmani resmi repo).
 */
export interface TajwidLegendExample {
  text: string;
  segments: AyatTextSegment[];
}

/**
 * Legenda tajwid (client): contoh ayat per hukum disiapkan pemanggil —
 * server dari data repo, render offline dari paket tajwid + teks
 * Utsmani yang terunduh — sehingga legenda bisa tampil offline penuh.
 */
export default function TajwidLegend({
  strings,
  locale,
  fontClassName,
  examples,
}: {
  strings: UIStrings;
  locale: Locale;
  fontClassName: string;
  examples: Record<string, TajwidLegendExample>;
}) {
  const groups = groupTajwidContentByColor();

  return (
    <section
      aria-label={strings.tajwidLegendTitle}
      className="animate-fade-up mt-6 rounded-3xl border border-amber-700/30 bg-amber-50 p-5 sm:p-6 dark:border-amber-400/30 dark:bg-amber-950/40"
    >
      <details className="group">
        <summary className="flex cursor-pointer list-none flex-col gap-3 [&::-webkit-details-marker]:hidden sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <span className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <span className="text-base font-bold tracking-tight text-amber-950 dark:text-amber-100">
              {strings.tajwidLegendTitle}
            </span>
            <span className="rounded-full bg-amber-600 px-2.5 py-1 text-xs font-bold tracking-wider text-white">
              {strings.tajwidAlphaBadge}
            </span>
            <span className="text-xs font-semibold text-amber-800 dark:text-amber-200">
              {strings.tajwidNotTeacherChecked}
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-200">
            {strings.tajwidLegendHint}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-4 w-4 transition-transform duration-300 group-open:rotate-180"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </span>
        </summary>

        <div className="mt-5 space-y-5">
          {groups.map((group) => (
            <section
              key={group.color}
              aria-label={TAJWID_COLOR_LABELS[group.color][locale]}
            >
              <h3 className="flex items-center gap-2 text-sm font-bold text-green-950 dark:text-white">
                <span
                  aria-hidden="true"
                  className={`h-3 w-3 rounded-full ring-1 ring-black/15 dark:ring-white/25 ${TAJWID_SWATCH_CLASSES[group.color]}`}
                />
                {TAJWID_COLOR_LABELS[group.color][locale]}
              </h3>
              <ul className="mt-2 grid gap-3 sm:grid-cols-2">
                {group.laws.map((content) => {
                  const example = examples[content.id] ?? {
                    text: "",
                    segments: [] as AyatTextSegment[],
                  };
                  const exampleSegments = example.segments;
                  const exampleLawIndex = tajwidLawIndex(content.id);
                  return (
                    <li
                      key={content.id}
                      className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-green-900/10 dark:bg-neutral-900 dark:ring-white/10"
                    >
                      <p
                        className={`text-sm font-bold ${TAJWID_COLOR_CLASSES[content.color]}`}
                      >
                        {content.name[locale]}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-neutral-700 dark:text-neutral-200">
                        <span className="font-semibold text-green-900 dark:text-green-300">
                          {strings.tajwidDefinitionLabel}:
                        </span>{" "}
                        {content.definition[locale]}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-neutral-700 dark:text-neutral-200">
                        <span className="font-semibold text-green-900 dark:text-green-300">
                          {strings.tajwidHowToReadLabel}:
                        </span>{" "}
                        {content.howToRead[locale]}
                      </p>
                      <div className="mt-3 rounded-xl bg-green-50 px-3 py-2 dark:bg-neutral-800">
                        <p className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                          {strings.tajwidExampleLabel}: QS.{" "}
                          {content.example.surah}:{content.example.ayat}
                        </p>
                        <p
                          dir="rtl"
                          lang="ar"
                          className={`${fontClassName} mt-1 text-2xl leading-[2.1] text-green-950 dark:text-green-50`}
                        >
                          {exampleSegments.map((segment, index) =>
                            segment.lawIndexes.includes(exampleLawIndex) ? (
                              <span
                                key={index}
                                className={TAJWID_COLOR_CLASSES[content.color]}
                              >
                                {segment.text}
                              </span>
                            ) : (
                              <span key={index}>{segment.text}</span>
                            ),
                          )}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </details>
    </section>
  );
}
