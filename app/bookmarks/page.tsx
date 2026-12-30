import { Suspense } from "react";
import type { Metadata } from "next";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/server";
import BookmarksCard from "@/components/quran/bookmarks-card";
import DynamicMarker from "@/components/dynamic-marker";

export async function generateMetadata(): Promise<Metadata> {
  return { title: dictionaries[await getLocale()].bookmarksTitle };
}

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-3xl grow px-4 pt-10 pb-16 sm:px-6">
      <Suspense fallback={null}>
        <DynamicMarker />
      </Suspense>
      <BookmarksCard asPage />
    </main>
  );
}
