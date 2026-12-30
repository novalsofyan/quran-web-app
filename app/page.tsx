import { Suspense } from "react";
import Hero from "@/components/homepage/hero";
import VerseOfTheDay from "@/components/homepage/verse-of-the-day";
import { getLocale } from "@/lib/i18n/server";

async function HeroSection() {
  const locale = await getLocale();
  return (
    <Hero
      initialLocale={locale}
      verseOfTheDay={<VerseOfTheDay locale={locale} />}
    />
  );
}

export default function Home() {
  return (
    <main className="grow">
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-6xl px-4 pt-14 pb-16 sm:px-6" aria-busy="true">
            <div className="h-8 w-56 animate-pulse rounded-full bg-green-200 dark:bg-neutral-800" />
            <div className="mt-6 h-12 w-3/4 animate-pulse rounded-2xl bg-green-200 dark:bg-neutral-800" />
            <div className="mt-4 h-5 w-1/2 animate-pulse rounded-full bg-green-200 dark:bg-neutral-800" />
            <span className="sr-only">Loading…</span>
          </div>
        }
      >
        <HeroSection />
      </Suspense>
    </main>
  );
}
