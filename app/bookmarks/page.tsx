import type { Metadata } from "next";
import { dictionaries } from "@/lib/i18n/dictionaries";
import BookmarksCard from "@/components/quran/bookmarks-card";

export function generateMetadata(): Metadata {
  return { title: dictionaries.en.bookmarksTitle };
}

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-3xl grow px-4 pt-10 pb-16 sm:px-6">
      <BookmarksCard asPage />
    </main>
  );
}
