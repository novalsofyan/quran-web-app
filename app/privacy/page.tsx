import { Suspense } from "react";
import type { Metadata } from "next";
import { LEGAL } from "@/lib/legal";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/server";
import LegalPage from "@/components/legal-page";

export function generateMetadata(): Metadata {
  return { title: dictionaries.en.footerPrivacy };
}

async function PrivacyContent() {
  const doc = LEGAL[await getLocale()].privacy;
  return <LegalPage doc={doc} />;
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <main
          className="mx-auto w-full max-w-3xl grow px-4 pt-10 pb-16 sm:px-6"
          aria-busy="true"
        >
          <div className="h-9 w-56 animate-pulse rounded-full bg-green-200 dark:bg-neutral-800" />
          <div className="mt-8 h-40 animate-pulse rounded-3xl bg-green-200 dark:bg-neutral-800" />
          <span className="sr-only">Loading…</span>
        </main>
      }
    >
      <PrivacyContent />
    </Suspense>
  );
}
