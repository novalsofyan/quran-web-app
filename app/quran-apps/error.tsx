"use client";

import { dictionaries } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/client";

// Error boundary untuk kegagalan fetch API surat.
// `reset()` me-render ulang segment, misal setelah API pulih.
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const strings = dictionaries[useLocale()];

  return (
    <main className="animate-fade-up mx-auto flex w-full max-w-xl grow flex-col items-center justify-center px-4 py-20 text-center">
      <h1 className="text-3xl font-bold tracking-tight text-green-950 dark:text-white">
        {strings.errorTitle}
      </h1>
      <p className="mt-3 leading-relaxed text-neutral-600 dark:text-neutral-300">
        {strings.errorDesc}
      </p>
      <button type="button" onClick={() => reset()} className="btn-primary mt-8">
        {strings.errorRetry}
      </button>
    </main>
  );
}
