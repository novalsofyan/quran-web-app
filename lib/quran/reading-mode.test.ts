import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  DEFAULT_READING_MODE,
  getLastReadHref,
  isReadingMode,
  parseReadingMode,
} from "./reading-mode";
import { parseBackup } from "../backup";

function makeBackup(settings: unknown): string {
  return JSON.stringify({
    format: "ldquran",
    version: 1,
    app: "quran-web-app",
    exportedAt: "2026-12-29T00:00:00.000Z",
    data: {
      settings,
      bookmarks: [],
      lastRead: null,
      location: null,
    },
  });
}

describe("preferensi mode baca", () => {
  test("default Surah dan tidak di-set otomatis", () => {
    assert.equal(DEFAULT_READING_MODE, "surah");
    assert.equal(parseReadingMode(undefined), "surah");
    assert.equal(parseReadingMode(""), "surah");
    assert.equal(parseReadingMode("lain"), "surah");
  });

  test("hanya surah/juz yang valid", () => {
    assert.equal(parseReadingMode("juz"), "juz");
    assert.equal(parseReadingMode("surah"), "surah");
    assert.equal(isReadingMode("juz"), true);
    assert.equal(isReadingMode("page"), false);
  });
});

describe("tautan Lanjut baca mengikuti mode", () => {
  test("mode Surah membuka halaman surah", () => {
    assert.equal(
      getLastReadHref({ nomorSurat: 2, nomorAyat: 255 }, "surah", "uthmani"),
      "/quran-apps/2#ayat-255",
    );
  });

  test("mode Juz membuka halaman juz + id ayat surah-ayat", () => {
    assert.equal(
      getLastReadHref({ nomorSurat: 2, nomorAyat: 142 }, "juz", "uthmani"),
      "/quran-apps/juz/2#ayat-2-142",
    );
    assert.equal(
      getLastReadHref({ nomorSurat: 114, nomorAyat: 6 }, "juz", "uthmani"),
      "/quran-apps/juz/30#ayat-114-6",
    );
  });

  test("mode Juz memakai batas juz jenis teks terpilih", () => {
    // 3:92 = juz 3 (Madinah), juz 4 (MSI/IndoPak).
    assert.equal(
      getLastReadHref({ nomorSurat: 3, nomorAyat: 92 }, "juz", "uthmani"),
      "/quran-apps/juz/3#ayat-3-92",
    );
    assert.equal(
      getLastReadHref({ nomorSurat: 3, nomorAyat: 92 }, "juz", "msi"),
      "/quran-apps/juz/4#ayat-3-92",
    );
    assert.equal(
      getLastReadHref({ nomorSurat: 3, nomorAyat: 92 }, "juz", "indopak"),
      "/quran-apps/juz/4#ayat-3-92",
    );
  });
});

describe("backup .ldquran dan preferensi", () => {
  test("backup lama tanpa field baru tetap valid", () => {
    const result = parseBackup(makeBackup({ locale: "id" }));
    assert.equal(result.ok, true);
  });

  test("preferensi baru ikut tersimpan & tervalidasi", () => {
    const result = parseBackup(
      makeBackup({
        readingMode: "juz",
        bookmarkGroupSort: "name",
        quranTextId: "msi",
        tajwidColors: true,
        tajwidWarningAccepted: true,
      }),
    );
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.backup.data.settings.readingMode, "juz");
      assert.equal(result.backup.data.settings.quranTextId, "msi");
    }
  });

  test("readingMode tidak valid ditolak", () => {
    const result = parseBackup(makeBackup({ readingMode: "halaman" }));
    assert.equal(result.ok, false);
  });
});
