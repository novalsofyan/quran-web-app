import { Suspense } from "react";
import type { Metadata } from "next";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/server";
import AboutContent from "@/components/about/about-content";
import DynamicMarker from "@/components/dynamic-marker";

export async function generateMetadata(): Promise<Metadata> {
  return { title: dictionaries[await getLocale()].aboutTitle };
}

async function AboutSection() {
  return <AboutContent initialLocale={await getLocale()} />;
}

export default function Page() {
  return (
    <>
      <Suspense fallback={null}>
        <DynamicMarker />
      </Suspense>
      <Suspense
        fallback={
          <main className="mx-auto w-full max-w-4xl grow px-4 pt-10 pb-16 sm:px-6" aria-busy="true">
            <div className="h-9 w-64 animate-pulse rounded-full bg-green-200 dark:bg-neutral-800" />
            <div className="mt-8 h-40 animate-pulse rounded-3xl bg-green-200 dark:bg-neutral-800" />
            <span className="sr-only">Loading…</span>
          </main>
        }
      >
        <AboutSection />
      </Suspense>
    </>
  );
}
