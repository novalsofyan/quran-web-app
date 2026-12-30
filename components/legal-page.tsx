"use client";

import { LEGAL, type LegalDocument } from "@/lib/legal";
import { useClientLocale } from "@/lib/i18n/client";
import type { Locale } from "@/lib/i18n/dictionaries";

const cardClassName =
  "rounded-3xl border border-green-900/10 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-neutral-900";

// Client Component: dokumen dipilih dari bahasa aktif lokal (render
// pertama memakai locale server dari cookie), agar tetap benar offline
// setelah ganti bahasa.
export default function LegalPage({
  kind,
  initialLocale,
}: {
  kind: "privacy" | "terms";
  initialLocale: Locale;
}) {
  const locale = useClientLocale(initialLocale);
  const doc: LegalDocument = LEGAL[locale][kind];

  return (
    <main className="mx-auto w-full max-w-3xl grow px-4 pt-10 pb-16 [overflow-wrap:anywhere] sm:px-6">
      <header className="animate-fade-up max-w-2xl">
        <p className="text-xs font-semibold tracking-widest text-green-700 uppercase dark:text-green-400">
          {doc.eyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-green-950 sm:text-4xl dark:text-white">
          {doc.title}
        </h1>
        <p className="mt-2 text-xs font-medium text-neutral-500 dark:text-neutral-400">
          {doc.effectiveDate}
        </p>
        <div className="mt-4 space-y-3 leading-relaxed text-neutral-600 dark:text-neutral-300">
          {doc.intro.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </header>

      <div
        className="animate-fade-up mt-8 space-y-4"
        style={{ animationDelay: "100ms" }}
      >
        {doc.sections.map((section) => (
          <section key={section.heading} className={cardClassName}>
            <h2 className="text-lg font-bold tracking-tight text-green-950 sm:text-xl dark:text-white">
              {section.heading}
            </h2>
            {section.paragraphs?.map((paragraph, index) => (
              <p
                key={index}
                className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300"
              >
                {paragraph}
              </p>
            ))}
            {section.bullets && (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-neutral-600 marker:text-green-700 dark:text-neutral-300 dark:marker:text-green-400">
                {section.bullets.map((bullet, index) => (
                  <li key={index}>{bullet}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <section className={cardClassName}>
          <h2 className="text-lg font-bold tracking-tight text-green-950 sm:text-xl dark:text-white">
            {doc.contactHeading}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
            <a
              href="mailto:novalsofyan.business@gmail.com"
              className="link-text"
            >
              novalsofyan.business@gmail.com
            </a>
            {" — "}
            {doc.contactBody.replace("novalsofyan.business@gmail.com", "").replace(/^[\s:：—-]+/, "")}
          </p>
        </section>
      </div>
    </main>
  );
}
