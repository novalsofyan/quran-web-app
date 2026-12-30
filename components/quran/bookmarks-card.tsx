"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BOOKMARKS_EVENT,
  bookmarkMatchesQuery,
  groupBookmarks,
  readBookmarks,
  removeBookmark,
  type AyatBookmark,
  type BookmarkGroupSort,
} from "@/lib/quran/bookmarks";
import { surahNameMatches } from "@/lib/quran/search-normalize";
import {
  SETTINGS_EVENT,
  readSettings,
  writeSettings,
} from "@/lib/settings";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/client";
import { useOnline } from "@/lib/offline/client";
import SelectMenu from "@/components/ui/select-menu";

interface BookmarksCardProps {
  /**
   * Mode halaman (`/bookmarks`): tanpa padding/margin luar, judul jadi h1,
   * dan tetap menampilkan penjelasan saat daftar kosong.
   */
  asPage?: boolean;
}

/**
 * Daftar ayat yang di-bookmark (localStorage), dikelompokkan per surah.
 * Kelompok bisa dibuka/tutup, ayat di dalamnya urut nomor ayat. Pencarian
 * longgar (nama surah, nomor, `2:255`, kata terjemahan) dan pilihan urutan
 * kelompok disimpan di Settings. SELALU tampil walau kosong agar menu
 * bookmark mudah ditemukan. Render pertama selalu kosong (sama di server
 * & client), data setelah mount.
 */
export default function BookmarksCard({ asPage = false }: BookmarksCardProps) {
  const [bookmarks, setBookmarks] = useState<AyatBookmark[]>([]);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<BookmarkGroupSort>("number");
  const [openGroups, setOpenGroups] = useState<Record<number, boolean>>({});
  const locale = useLocale();
  const offline = !useOnline();
  const strings = dictionaries[locale];

  useEffect(() => {
    const syncBookmarks = () => setBookmarks(readBookmarks());
    const syncSettings = () =>
      setSort(readSettings().bookmarkGroupSort ?? "number");
    syncBookmarks();
    syncSettings();
    window.addEventListener(BOOKMARKS_EVENT, syncBookmarks);
    window.addEventListener("storage", syncBookmarks);
    window.addEventListener(SETTINGS_EVENT, syncSettings);
    return () => {
      window.removeEventListener(BOOKMARKS_EVENT, syncBookmarks);
      window.removeEventListener("storage", syncBookmarks);
      window.removeEventListener(SETTINGS_EVENT, syncSettings);
    };
  }, []);

  const groups = useMemo(() => {
    const filtered = bookmarks.filter((bookmark) =>
      bookmarkMatchesQuery(bookmark, query, surahNameMatches),
    );
    return groupBookmarks(filtered, sort);
  }, [bookmarks, query, sort]);

  const searching = query.trim().length > 0;
  const handleSortChange = (value: string) => {
    const next: BookmarkGroupSort = value === "name" ? "name" : "number";
    setSort(next);
    writeSettings({ bookmarkGroupSort: next });
  };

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
              strokeLinejoin="round"
              strokeLinecap="round"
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
            {offline ? (
              // Sengaja anchor biasa saat offline: muat dokumen dari
              // cache service worker (navigasi RSC tidak tersedia).
              // eslint-disable-next-line @next/next/no-html-link-for-pages
              <a href="/quran-apps?page=1" className="btn-primary mt-4">
                {strings.bookmarksStartReading}
              </a>
            ) : (
              <Link href="/quran-apps?page=1" className="btn-primary mt-4">
                {strings.bookmarksStartReading}
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="mt-5 flex flex-wrap items-end gap-3">
              <div className="min-w-0 grow">
                <label
                  htmlFor="bookmark-search"
                  className="sr-only"
                >
                  {strings.bookmarksSearchLabel}
                </label>
                <input
                  id="bookmark-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={strings.bookmarksSearchPlaceholder}
                  aria-label={strings.bookmarksSearchLabel}
                  className="h-10 w-full rounded-full border border-green-900/15 bg-white px-4 py-0 text-sm text-neutral-800 shadow-sm focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none dark:border-white/15 dark:bg-neutral-900 dark:text-neutral-100"
                />
              </div>
              <div className="w-full sm:w-auto">
                <span
                  id="bookmark-sort-label"
                  className="mb-1 block text-xs font-semibold tracking-wide text-green-900 uppercase dark:text-green-300"
                >
                  {strings.bookmarksSortLabel}
                </span>
                <SelectMenu
                  id="bookmark-sort"
                  value={sort}
                  onChange={(value) => handleSortChange(value)}
                  options={[
                    { value: "name", label: strings.bookmarksSortByName },
                    { value: "number", label: strings.bookmarksSortByNumber },
                  ]}
                  labeledBy="bookmark-sort-label"
                />
              </div>
            </div>

            {groups.length === 0 ? (
              <div
                role="status"
                className="mt-5 rounded-2xl border border-dashed border-green-900/20 bg-green-50/60 px-5 py-6 text-center dark:border-white/15 dark:bg-neutral-800/60"
              >
                <p className="font-semibold text-green-950 dark:text-white">
                  {strings.bookmarksNoResults(query.trim())}
                </p>
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="btn-secondary mt-4"
                >
                  {strings.clearSearch}
                </button>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {groups.map((group) => {
                  const open = searching
                    ? true
                    : (openGroups[group.nomorSurat] ?? true);
                  const panelId = `bookmark-group-${group.nomorSurat}`;
                  return (
                    <section
                      key={group.nomorSurat}
                      aria-label={`${group.namaLatin} (${group.nomorSurat})`}
                      className="overflow-hidden rounded-2xl bg-green-50 dark:bg-neutral-800"
                    >
                      <h3>
                        <button
                          type="button"
                          aria-expanded={open}
                          aria-controls={panelId}
                          onClick={() =>
                            setOpenGroups((prev) => ({
                              ...prev,
                              [group.nomorSurat]: !open,
                            }))
                          }
                          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none"
                        >
                          <span className="min-w-0">
                            <span className="block truncate font-semibold text-green-950 dark:text-white">
                              {group.namaLatin} ({group.nomorSurat})
                            </span>
                            <span className="block text-xs text-neutral-600 dark:text-neutral-300">
                              {strings.bookmarksGroupCount(group.items.length)}
                            </span>
                          </span>
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                            className={`h-5 w-5 shrink-0 text-green-800 transition-transform duration-300 dark:text-green-300 ${open ? "rotate-180" : ""}`}
                          >
                            <path d="m6 9 6 6 6-6" />
                          </svg>
                        </button>
                      </h3>
                      {open && (
                        <ul id={panelId} className="space-y-2 px-3 pb-3">
                          {group.items.map((bookmark, index) => (
                            <li
                              key={`${bookmark.nomorSurat}-${bookmark.nomorAyat}`}
                              className="animate-fade-up flex items-start justify-between gap-3 rounded-xl bg-white px-4 py-3 dark:bg-neutral-900"
                              style={{
                                animationDelay: `${Math.min(index, 9) * 40}ms`,
                              }}
                            >
                              {offline ? (
                                <a
                                  href={`/quran-apps/${bookmark.nomorSurat}#ayat-${bookmark.nomorAyat}`}
                                  className="min-w-0 flex-1 rounded-md focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none"
                                >
                                  <span className="block font-semibold text-green-950 dark:text-white">
                                    {strings.lastReadAyat(bookmark.nomorAyat)}
                                  </span>
                                  {bookmark.teksIndonesia && (
                                    <span className="mt-1 line-clamp-2 block text-sm text-neutral-600 dark:text-neutral-300">
                                      {bookmark.teksIndonesia}
                                    </span>
                                  )}
                                </a>
                              ) : (
                                <Link
                                  href={`/quran-apps/${bookmark.nomorSurat}#ayat-${bookmark.nomorAyat}`}
                                  className="min-w-0 flex-1 rounded-md focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none"
                                >
                                  <span className="block font-semibold text-green-950 dark:text-white">
                                    {strings.lastReadAyat(bookmark.nomorAyat)}
                                  </span>
                                  {bookmark.teksIndonesia && (
                                    <span className="mt-1 line-clamp-2 block text-sm text-neutral-600 dark:text-neutral-300">
                                      {bookmark.teksIndonesia}
                                    </span>
                                  )}
                                </Link>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  removeBookmark(
                                    bookmark.nomorSurat,
                                    bookmark.nomorAyat,
                                  )
                                }
                                aria-label={strings.removeBookmark}
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-neutral-500 transition-all duration-300 hover:bg-green-50 hover:text-red-700 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none dark:hover:bg-neutral-700"
                              >
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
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
                    </section>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
