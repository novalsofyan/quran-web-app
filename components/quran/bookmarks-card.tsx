"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BOOKMARKS_EVENT,
  readBookmarks,
  removeBookmark,
  type AyatBookmark,
} from "@/lib/quran/bookmarks";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/client";

/**
 * Daftar ayat yang di-bookmark (localStorage), ditampilkan di beranda.
 * Render pertama selalu kosong (sama di server & client), data setelah mount.
 * Kartu tidak muncul sama sekali bila belum ada bookmark.
 */
export default function BookmarksCard() {
  const [bookmarks, setBookmarks] = useState<AyatBookmark[]>([]);
  const locale = useLocale();
  const strings = dictionaries[locale];

  useEffect(() => {
    const sync = () => setBookmarks(readBookmarks());
    sync();
    window.addEventListener(BOOKMARKS_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(BOOKMARKS_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  if (bookmarks.length === 0) return null;

  return (
    <section
      aria-label={strings.bookmarksTitle}
      className="animate-fade-up mx-auto mt-2 mb-10 w-full max-w-6xl px-4 sm:px-6"
    >
      <div className="rounded-3xl border border-green-900/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900">
        <h2 className="text-lg font-bold tracking-tight text-green-950 dark:text-white">
          🔖 {strings.bookmarksTitle}
        </h2>
        <ul className="mt-4 space-y-3">
          {bookmarks.map((bookmark) => (
            <li
              key={`${bookmark.nomorSurat}-${bookmark.nomorAyat}`}
              className="flex items-start justify-between gap-3 rounded-2xl bg-green-50 px-4 py-3 dark:bg-neutral-800"
            >
              <Link
                href={`/quran-apps/${bookmark.nomorSurat}#ayat-${bookmark.nomorAyat}`}
                className="min-w-0 flex-1"
              >
                <span className="block font-semibold text-green-950 dark:text-white">
                  {bookmark.namaLatin} ({bookmark.nomorSurat}): {bookmark.nomorAyat}
                </span>
                {bookmark.teksIndonesia && (
                  <span className="mt-1 line-clamp-2 block text-sm text-neutral-600 dark:text-neutral-300">
                    {bookmark.teksIndonesia}
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={() => removeBookmark(bookmark.nomorSurat, bookmark.nomorAyat)}
                aria-label={strings.removeBookmark}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-neutral-500 transition-all duration-300 hover:bg-white hover:text-red-700 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none dark:hover:bg-neutral-700"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-4 w-4" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
