"use client";

import ButtonLink from "@/components/ui/button-link";
import { dictionaries, type Locale } from "@/lib/i18n/dictionaries";
import { useClientLocale } from "@/lib/i18n/client";

// Client Component agar teks halaman /offline ikut bahasa aktif lokal
// (halaman ini justru dibuka saat server tidak terjangkau).
export default function OfflineContent({
  initialLocale,
}: {
  initialLocale: Locale;
}) {
  const strings = dictionaries[useClientLocale(initialLocale)];

  return (
    <main className="animate-fade-up mx-auto flex w-full max-w-xl grow flex-col items-center justify-center px-4 py-20 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7" aria-hidden="true">
          <path d="M2 2l20 20" />
          <path d="M8.5 16.5a5 5 0 0 1 7 0" />
          <path d="M2 8.82a15 15 0 0 1 4.17-2.65" />
          <path d="M5 13a10 10 0 0 1 5.24-2.76" />
          <line x1="12" x2="12.01" y1="20" y2="20" />
        </svg>
      </span>
      <h1 className="mt-6 text-3xl font-bold tracking-tight text-green-950 dark:text-white">
        {strings.offlineTitle}
      </h1>
      <p className="mt-3 leading-relaxed text-neutral-600 dark:text-neutral-300">
        {strings.offlineDesc}
      </p>
      <div className="mt-8">
        <ButtonLink href="/">{strings.offlineCta}</ButtonLink>
      </div>
    </main>
  );
}
