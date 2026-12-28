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

export type BookmarkGroupSort = "name" | "number";

export interface BookmarkGroup {
  nomorSurat: number;
  namaLatin: string;
  /** Ayat dalam kelompok selalu urut nomor ayat kecil → besar. */
  items: AyatBookmark[];
}

/**
 * Kelompokkan bookmark per surah (Fase 2). Urutan kelompok: "number" =
 * nomor surah 1–114, "name" = nama Latin A–Z (dibandingkan setelah
 * dilucuti diakritiknya agar `Āli…` tidak jatuh di akhir). Murni & bisa
 * dites, tidak membaca localStorage.
 */
export function groupBookmarks(
  bookmarks: AyatBookmark[],
  sort: BookmarkGroupSort = "number",
): BookmarkGroup[] {
  const bySurah = new Map<number, BookmarkGroup>();
  for (const bookmark of bookmarks) {
    const group =
      bySurah.get(bookmark.nomorSurat) ??
      ({
        nomorSurat: bookmark.nomorSurat,
        namaLatin: bookmark.namaLatin,
        items: [],
      } as BookmarkGroup);
    group.items.push(bookmark);
    bySurah.set(bookmark.nomorSurat, group);
  }
  const groups = [...bySurah.values()];
  for (const group of groups) {
    group.items.sort((a, b) => a.nomorAyat - b.nomorAyat);
  }
  groups.sort((a, b) =>
    sort === "name"
      ? stripMarks(a.namaLatin).localeCompare(stripMarks(b.namaLatin)) ||
        a.nomorSurat - b.nomorSurat
      : a.nomorSurat - b.nomorSurat,
  );
  return groups;
}

function stripMarks(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

/**
 * Pencocokan kolom pencarian bookmark: pola `2:255`, nomor surah (atau
 * nomor ayat persis), nama surah longgar (modul search-normalize), atau
 * kata di cuplikan terjemahan tersimpan. `matchesName` disuntikkan agar
 * modul ini tetap tidak bergantung window; pemanggil memakai
 * `surahNameMatches` dari `search-normalize`.
 */
export function bookmarkMatchesQuery(
  bookmark: AyatBookmark,
  query: string,
  matchesName: (query: string, namaLatin: string) => boolean,
): boolean {
  const q = query.trim();
  if (!q) return true;
  const ref = q.match(/^(\d+)\s*[:.]\s*(\d+)$/);
  if (ref) {
    return bookmark.nomorSurat === Number(ref[1]) && bookmark.nomorAyat === Number(ref[2]);
  }
  if (/^\d+$/.test(q)) {
    return (
      String(bookmark.nomorSurat).includes(q) ||
      bookmark.nomorAyat === Number.parseInt(q, 10)
    );
  }
  return (
    matchesName(q, bookmark.namaLatin) ||
    normalizeLoose(bookmark.teksIndonesia ?? "").includes(normalizeLoose(q))
  );
}

function normalizeLoose(text: string): string {
  return stripMarks(text).replace(/[^\p{L}\p{N}\s]/gu, " ");
}

export function removeBookmark(nomorSurat: number, nomorAyat: number): void {
  writeBookmarks(
    readBookmarks().filter(
      (b) => b.nomorSurat !== nomorSurat || b.nomorAyat !== nomorAyat,
    ),
  );
}
