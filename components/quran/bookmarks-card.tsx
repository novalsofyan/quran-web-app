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

interface BookmarksCardProps {
  /**
   * Mode halaman (`/bookmarks`): tanpa padding/margin luar, judul jadi h1,
   * dan tetap menampilkan penjelasan saat daftar kosong.
   */
  asPage?: boolean;
}

/**
 * Daftar ayat yang di-bookmark (localStorage). SELALU tampil walau kosong
 * (dengan penjelasan cara bookmark) agar menu/fitur bookmark mudah ditemukan.
 * Render pertama selalu kosong (sama di server & client), data setelah mount.
 */
export default function BookmarksCard({ asPage = false }: BookmarksCardProps) {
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

  return (
    <section
      aria-label={strings.bookmarksTitle}
      className={
        asPage
          ? "animate-fade-up"
          : "animate-fade-up mx-auto mt-8 mb-10 w-full max-w-6xl px-4 sm:px-6"
      }
    >
      <div
        className={
          asPage
            ? ""
            : "rounded-3xl border border-green-900/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-neutral-900"
        }
      >
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-green-700 text-white">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
          </span>
          <div>
            {asPage ? (
              <h1 className="text-3xl font-bold tracking-tight text-green-950 sm:text-4xl dark:text-white">
                {strings.bookmarksTitle}
              </h1>
            ) : (
              <h2 className="text-lg font-bold tracking-tight text-green-950 dark:text-white">
                {strings.bookmarksTitle}
              </h2>
            )}
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">
              {strings.bookmarksSubtitle}
            </p>
          </div>
        </div>

        {bookmarks.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-green-900/20 bg-green-50/60 px-5 py-6 text-center dark:border-white/15 dark:bg-neutral-800/60">
            <p className="font-semibold text-green-950 dark:text-white">
              {strings.bookmarksEmptyTitle}
            </p>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
              {strings.bookmarksEmptyDesc}
            </p>
            <Link href="/quran-apps?page=1" className="btn-primary mt-4">
              {strings.bookmarksStartReading}
            </Link>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {bookmarks.map((bookmark, index) => (
              <li
                key={`${bookmark.nomorSurat}-${bookmark.nomorAyat}`}
                className="animate-fade-up flex items-start justify-between gap-3 rounded-2xl bg-green-50 px-4 py-3 dark:bg-neutral-800"
                style={{
                  animationDelay: `${Math.min(index, 9) * 40}ms`,
                }}
              >
                <Link
                  href={`/quran-apps/${bookmark.nomorSurat}#ayat-${bookmark.nomorAyat}`}
                  className="min-w-0 flex-1"
                >
                  <span className="block font-semibold text-green-950 dark:text-white">
                    {bookmark.namaLatin} ({bookmark.nomorSurat}):{" "}
                    {bookmark.nomorAyat}
                  </span>
                  {bookmark.teksIndonesia && (
                    <span className="mt-1 line-clamp-2 block text-sm text-neutral-600 dark:text-neutral-300">
                      {bookmark.teksIndonesia}
                    </span>
                  )}
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    removeBookmark(bookmark.nomorSurat, bookmark.nomorAyat)
                  }
                  aria-label={strings.removeBookmark}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-neutral-500 transition-all duration-300 hover:bg-white hover:text-red-700 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none dark:hover:bg-neutral-700"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
