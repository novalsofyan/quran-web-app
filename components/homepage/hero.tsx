"use client";

import AppLink from "@/components/ui/app-link";
import ButtonLink from "../ui/button-link";
import Image from "next/image";
import type { ReactNode } from "react";
import { dictionaries, type Locale } from "@/lib/i18n/dictionaries";
import { useClientLocale } from "@/lib/i18n/client";

const FEATURE_ICONS: ReactNode[] = [
  <svg key="book" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
  </svg>,
  <svg key="lang" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
    <path d="m5 8 6 6" />
    <path d="m4 14 6-6 2-3" />
    <path d="M2 5h12" />
    <path d="M7 2h1" />
    <path d="m22 22-5-10-5 10" />
    <path d="M14 18h6" />
  </svg>,
  <svg key="bolt" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
    <path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" />
  </svg>,
];

export default function Hero({
  initialLocale,
  verseOfTheDay,
}: {
  initialLocale: Locale;
  verseOfTheDay: ReactNode;
}) {
  const locale = useClientLocale(initialLocale);
  const strings = dictionaries[locale];
  const stats = [
    { value: "114", label: strings.statSurah },
    { value: "6.236", label: strings.statAyat },
    { value: "3", label: strings.statUthmani },
  ];

  return (
    <>
      <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pt-14 pb-16 sm:px-6 lg:grid-cols-2 lg:pt-20">
        <div className="animate-fade-up text-center lg:text-left">
          <p className="inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-1.5 text-xs font-semibold tracking-wide text-green-800 uppercase dark:bg-green-950 dark:text-green-300">
            <span className="h-1.5 w-1.5 rounded-full bg-green-600" aria-hidden="true" />
            {strings.heroBadge}
          </p>
          <h1 className="mt-6 text-4xl font-bold tracking-tight text-green-950 sm:text-5xl dark:text-white">
            {strings.heroTitle}
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg lg:mx-0 dark:text-neutral-300">
            {strings.heroDescription}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <ButtonLink href="/quran-apps?page=1">{strings.heroCtaRead}</ButtonLink>
            <ButtonLink href="/about" variant="secondary">
              {strings.heroCtaAbout}
            </ButtonLink>
          </div>
          <dl className="mt-10 flex items-center justify-center gap-8 lg:justify-start">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center lg:text-left">
                <dt className="order-2 mt-1 block text-xs font-medium tracking-wide text-neutral-500 uppercase dark:text-neutral-400">
                  {stat.label}
                </dt>
                <dd className="text-2xl font-bold text-green-800 dark:text-green-300">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mx-auto mt-6 max-w-xl text-xs leading-relaxed text-neutral-500 lg:mx-0 dark:text-neutral-400">
            {strings.homeDataSource}{" "}
            <AppLink
              href="https://dev.islamiccontent.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="link-text"
            >
              dev.islamiccontent.org
            </AppLink>
          </p>
        </div>

        <div
          className="animate-fade-up flex flex-col items-center"
          style={{ animationDelay: "150ms" }}
        >
          <div className="rounded-[2rem] bg-green-50 p-8 shadow-xl ring-1 ring-green-900/10 sm:p-12 dark:bg-green-950 dark:ring-white/10">
            <Image
              src="/img/quran-logo.svg"
              alt="Quran Logo"
              width={300}
              height={300}
              priority
              className="animate-float h-auto w-[220px] select-none sm:w-[280px] lg:w-[320px]"
              draggable="false"
            />
          </div>
          <p className="mt-4 text-center text-xs text-neutral-500 dark:text-neutral-400">
            {strings.logoCreditBy}{" "}
            <AppLink href="https://commons.wikimedia.org/wiki/File:Quran_Kareem_logo.png" target="_blank" rel="noopener noreferrer" className="link-text">
              محمد الحراق
            </AppLink>
          </p>
        </div>
      </section>

      {/* Terakhir Dibaca & Bookmark hanya ada di halaman masing-masing
          (/quran-apps dan /bookmarks) agar beranda tidak redundan. */}
      {verseOfTheDay}

      {/* Info agar pengguna aware bisa backup/import semua data (.ldquran). */}
      <section
        aria-label={strings.homeBackupTitle}
        className="animate-fade-up mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6"
      >
        <div className="flex flex-col items-start gap-4 rounded-3xl border border-green-900/10 bg-green-50/70 p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-7 dark:border-white/10 dark:bg-neutral-900">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-green-700 text-white">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <path d="m7 10 5 5 5-5" />
                <path d="M12 15V3" />
              </svg>
            </span>
            <div>
              <h2 className="text-base font-bold text-green-950 sm:text-lg dark:text-white">
                {strings.homeBackupTitle}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                {strings.homeBackupDesc}
              </p>
            </div>
          </div>
          <AppLink
            href="/settings#backup"
            className="btn-secondary shrink-0"
          >
            {strings.homeBackupCta}
          </AppLink>
        </div>
      </section>

      <section
        aria-label={strings.heroBadge}
        className="border-y border-green-900/10 bg-white dark:border-white/10 dark:bg-neutral-900"
      >
        <div className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-12 sm:px-6 md:grid-cols-3">
          {strings.features.map((feature, index) => (
            <article
              key={feature.title}
              className="animate-fade-up rounded-3xl border border-green-900/10 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-green-600/40 hover:shadow-lg dark:border-white/10 dark:bg-neutral-950"
              style={{ animationDelay: `${index * 120}ms` }}
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-700 text-white">
                {FEATURE_ICONS[index]}
              </span>
              <h2 className="mt-4 text-lg font-semibold text-green-950 dark:text-white">
                {feature.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
