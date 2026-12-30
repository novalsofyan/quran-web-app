"use client";

import ButtonLink from "@/components/ui/button-link";
import Link from "next/link";
import { dictionaries, type Locale } from "@/lib/i18n/dictionaries";
import { useClientLocale } from "@/lib/i18n/client";
import WebsiteFeedbackForm from "@/components/feedback/website-feedback-form";

const cardClassName =
  "rounded-3xl border border-green-900/10 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-green-600/40 hover:shadow-md sm:p-8 dark:border-white/10 dark:bg-neutral-900";

const headingClassName =
  "text-xl font-bold tracking-tight text-green-950 sm:text-2xl dark:text-white";

// Client Component agar teks halaman Tentang ikut bahasa aktif lokal,
// termasuk offline setelah ganti bahasa.
export default function AboutContent({
  initialLocale,
}: {
  initialLocale: Locale;
}) {
  const strings = dictionaries[useClientLocale(initialLocale)];

  return (
    <main className="mx-auto w-full max-w-4xl grow px-4 pt-10 pb-16 sm:px-6">
      <header className="animate-fade-up max-w-2xl">
        <p className="text-xs font-semibold tracking-widest text-green-700 uppercase dark:text-green-400">
          {strings.aboutEyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-green-950 sm:text-4xl dark:text-white">
          {strings.aboutTitle}
        </h1>
        <p className="mt-3 leading-relaxed text-neutral-600 dark:text-neutral-300">
          {strings.aboutIntro}
        </p>
      </header>

      <div className="animate-fade-up mt-8 space-y-4" style={{ animationDelay: "100ms" }}>
        <section className={cardClassName} aria-labelledby="tujuan">
          <h2 id="tujuan" className={headingClassName}>
            {strings.aboutGoalsTitle}
          </h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 leading-relaxed text-neutral-700 marker:font-semibold marker:text-green-700 dark:text-neutral-200 dark:marker:text-green-400">
            <li>{strings.aboutGoal1}</li>
            <li>{strings.aboutGoal2}</li>
          </ol>
        </section>

        <section className={cardClassName} aria-labelledby="tim">
          <h2 id="tim" className={headingClassName}>
            {strings.aboutTeamTitle}
          </h2>
          <ul className="mt-4 space-y-2 leading-relaxed text-neutral-700 dark:text-neutral-200">
            <li>
              <span className="font-semibold text-green-950 dark:text-white">
                Noval Sofyan Ramadhan
              </span>{" "}
              <span className="text-neutral-500 dark:text-neutral-400">(NOSORA)</span>
            </li>
          </ul>
        </section>

        <section className={cardClassName} aria-labelledby="teknologi">
          <h2 id="teknologi" className={headingClassName}>
            {strings.aboutTechTitle}
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {["React + Next.js", "TypeScript", "Tailwind CSS"].map((tech) => (
              <li
                key={tech}
                className="rounded-full bg-green-50 px-3 py-1.5 text-sm font-medium text-green-800 ring-1 ring-green-700/15 dark:bg-green-950 dark:text-green-300 dark:ring-white/10"
              >
                {tech}
              </li>
            ))}
          </ul>
          <ul className="mt-5 list-decimal space-y-2 pl-5 leading-relaxed text-neutral-700 marker:font-semibold marker:text-green-700 dark:text-neutral-200 dark:marker:text-green-400">
            <li>{strings.aboutFontLine}</li>
            <li>{strings.aboutTextSources}</li>
            <li>
              {strings.aboutTajwidAttribution}{" "}
              <Link
                href="https://github.com/quran-ws/quran-tajweed"
                target="_blank"
                rel="noopener noreferrer"
                className="link-text"
              >
                github.com/quran-ws/quran-tajweed
              </Link>
            </li>
            <li>
              API:{" "}
              <Link href="https://dev.islamiccontent.org/docs" target="_blank" rel="noopener noreferrer" className="link-text">
                https://dev.islamiccontent.org/docs
              </Link>{" "}
              ({strings.aboutApiLine.replace(/^API:?\s*/, "")})
            </li>
            <li>
              {strings.aboutLocationLine}{" — "}
              <Link href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="link-text">
                open-meteo.com
              </Link>{" · "}
              <Link href="https://www.bigdatacloud.com/" target="_blank" rel="noopener noreferrer" className="link-text">
                bigdatacloud.com
              </Link>
            </li>
          </ul>
        </section>

        <section className={cardClassName} aria-labelledby="saran">
          <h2 id="saran" className={headingClassName}>
            {strings.feedbackTitle}
          </h2>
          <p className="mt-3 leading-relaxed text-neutral-600 dark:text-neutral-300">
            {strings.feedbackDesc}{" "}
            <a href="mailto:novalsofyan.business@gmail.com" className="link-text">
              novalsofyan.business@gmail.com
            </a>
          </p>
          <div className="mt-5">
            <WebsiteFeedbackForm />
          </div>
        </section>
      </div>

      <div className="mt-8 flex justify-center">
        <ButtonLink href="https://github.com/novalsofyan/quran-web-app">
          GitHub Code
        </ButtonLink>
      </div>
    </main>
  );
}
