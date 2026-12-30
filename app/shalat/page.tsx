import { Suspense } from "react";
import type { Metadata } from "next";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/server";
import { getIpLocation } from "@/lib/shalat/server-location";
import ShalatClient from "@/components/shalat/shalat-client";

export async function generateMetadata(): Promise<Metadata> {
  return { title: dictionaries[(await getLocale())].shalatPageTitle };
}

async function ShalatContent() {
  // Header geolokasi hosting dibaca per request di dalam Suspense agar
  // shell halaman tetap ter-prerender (Cache Components).
  const ipLocation = await getIpLocation();
  return <ShalatClient ipLocation={ipLocation} />;
}

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-4xl grow px-4 pt-10 pb-16 sm:px-6">
      <Suspense fallback={<ShalatClient ipLocation={null} />}>
        <ShalatContent />
      </Suspense>
    </main>
  );
}
