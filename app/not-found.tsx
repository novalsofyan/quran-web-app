import { Suspense } from "react";
import ButtonLink from "@/components/ui/button-link";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/server";

async function NotFoundContent() {
  const strings = dictionaries[await getLocale()];

  return (
    <main className="animate-fade-up mx-auto flex w-full max-w-xl grow flex-col items-center justify-center px-4 py-20 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-2xl font-bold text-green-800 dark:bg-green-950 dark:text-green-300">
        404
      </span>
      <h1 className="mt-6 text-3xl font-bold tracking-tight text-green-950 dark:text-white">
        {strings.notFoundTitle}
      </h1>
      <p className="mt-3 leading-relaxed text-neutral-600 dark:text-neutral-300">
        {strings.notFoundDesc}
      </p>
      <div className="mt-8">
        <ButtonLink href="/quran-apps?page=1">{strings.notFoundCta}</ButtonLink>
      </div>
    </main>
  );
}

export default function NotFound() {
  return (
    <Suspense fallback={null}>
      <NotFoundContent />
    </Suspense>
  );
}
