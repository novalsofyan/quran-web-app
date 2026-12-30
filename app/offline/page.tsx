import { Suspense } from "react";
import type { Metadata } from "next";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/server";
import OfflineContent from "@/components/offline-content";
import DynamicMarker from "@/components/dynamic-marker";

export async function generateMetadata(): Promise<Metadata> {
  return { title: dictionaries[await getLocale()].offlineTitle };
}

async function OfflineSection() {
  return <OfflineContent initialLocale={await getLocale()} />;
}

export default function OfflinePage() {
  return (
    <>
      <Suspense fallback={null}>
        <DynamicMarker />
      </Suspense>
      <Suspense fallback={null}>
        <OfflineSection />
      </Suspense>
    </>
  );
}
