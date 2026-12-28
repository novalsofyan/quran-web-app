import {
  TAJWID_COLOR_CLASSES,
  TAJWID_LAWS,
  TAJWID_SWATCH_CLASSES,
  tajwidLawLabelKeys,
} from "@/lib/quran/tajwid-colors";
import type { UIStrings } from "@/lib/i18n/dictionaries";

/**
 * Legenda tajwid warna ALPHA. Label ALPHA dan status "belum diperiksa guru"
 * selalu terlihat di setiap halaman yang memakai pewarnaan.
 */
export default function TajwidLegend({ strings }: { strings: UIStrings }) {
  return (
    <section
      aria-label={strings.tajwidLegendTitle}
      className="animate-fade-up mt-6 rounded-3xl border border-amber-700/30 bg-amber-50 p-5 dark:border-amber-400/30 dark:bg-amber-950/30"
    >
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-base font-bold tracking-tight text-amber-950 dark:text-amber-100">
          {strings.tajwidLegendTitle}
        </h2>
        <span className="rounded-full bg-amber-600 px-2.5 py-0.5 text-xs font-bold tracking-wider text-white">
          {strings.tajwidAlphaBadge}
        </span>
        <span className="text-xs font-semibold text-amber-800 dark:text-amber-200">
          {strings.tajwidNotTeacherChecked}
        </span>
      </div>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {TAJWID_LAWS.map((law) => {
          const keys = tajwidLawLabelKeys(law.id);
          if (!keys) return null;
          return (
            <li key={law.id} className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className={`mt-1.5 h-3 w-3 shrink-0 rounded-full ring-1 ring-black/15 dark:ring-white/25 ${TAJWID_SWATCH_CLASSES[law.color]}`}
              />
              <span>
                <span
                  className={`text-sm font-semibold ${TAJWID_COLOR_CLASSES[law.color]}`}
                >
                  {strings[keys.name]}
                </span>{" "}
                <span className="text-sm text-neutral-700 dark:text-neutral-300">
                  — {strings[keys.desc]}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
