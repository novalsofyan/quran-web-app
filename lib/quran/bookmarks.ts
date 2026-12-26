// Bookmark ayat disimpan lokal di browser (localStorage), bukan di server.
// Aman di-import Client Component; semua akses window dibungkus try/catch.

export interface AyatBookmark {
  nomorSurat: number;
  namaLatin: string;
  nomorAyat: number;
  /** Cuplikan terjemahan saat disimpan, untuk daftar bookmark di beranda. */
  teksIndonesia: string;
  addedAt: number;
}

export const BOOKMARKS_STORAGE_KEY = "quran-web:bookmarks";
const STORAGE_KEY = BOOKMARKS_STORAGE_KEY;
export const BOOKMARKS_EVENT = "quran:bookmarks-changed";

export function readBookmarks(): AyatBookmark[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is AyatBookmark =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as AyatBookmark).nomorSurat === "number" &&
        typeof (item as AyatBookmark).nomorAyat === "number",
    );
  } catch {
    return [];
  }
}

function writeBookmarks(bookmarks: AyatBookmark[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
    window.dispatchEvent(new Event(BOOKMARKS_EVENT));
  } catch {
    // localStorage penuh/tidak tersedia: abaikan.
  }
}

export function isBookmarked(nomorSurat: number, nomorAyat: number): boolean {
  return readBookmarks().some(
    (b) => b.nomorSurat === nomorSurat && b.nomorAyat === nomorAyat,
  );
}

/** Tambah bila belum ada, hapus bila sudah ada. Mengembalikan status baru. */
export function toggleBookmark(bookmark: Omit<AyatBookmark, "addedAt">): boolean {
  const current = readBookmarks();
  const exists = current.some(
    (b) =>
      b.nomorSurat === bookmark.nomorSurat && b.nomorAyat === bookmark.nomorAyat,
  );
  writeBookmarks(
    exists
      ? current.filter(
          (b) =>
            b.nomorSurat !== bookmark.nomorSurat ||
            b.nomorAyat !== bookmark.nomorAyat,
        )
      : [{ ...bookmark, addedAt: Date.now() }, ...current],
  );
  return !exists;
}

export function removeBookmark(nomorSurat: number, nomorAyat: number): void {
  writeBookmarks(
    readBookmarks().filter(
      (b) => b.nomorSurat !== nomorSurat || b.nomorAyat !== nomorAyat,
    ),
  );
}
