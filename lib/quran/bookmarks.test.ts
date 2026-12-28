import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  bookmarkMatchesQuery,
  groupBookmarks,
  type AyatBookmark,
} from "./bookmarks";
import { surahNameMatches } from "./search-normalize";

function bm(nomorSurat: number, namaLatin: string, nomorAyat: number): AyatBookmark {
  return {
    nomorSurat,
    namaLatin,
    nomorAyat,
    teksIndonesia: "cuplikan terjemahan",
    addedAt: 0,
  };
}

const DATA: AyatBookmark[] = [
  bm(2, "Al-Baqarah", 255),
  bm(4, "An-Nisā`", 30),
  bm(2, "Al-Baqarah", 1),
  bm(3, "Āli 'Imrān", 200),
  bm(2, "Al-Baqarah", 186),
];

describe("groupBookmarks", () => {
  test("dikelompokkan per surah, ayat urut kecil→besar", () => {
    const groups = groupBookmarks(DATA, "number");
    assert.deepEqual(
      groups.map((g) => g.nomorSurat),
      [2, 3, 4],
    );
    assert.deepEqual(
      groups[0].items.map((i) => i.nomorAyat),
      [1, 186, 255],
    );
    assert.equal(groups[0].namaLatin, "Al-Baqarah");
  });

  test("urutan nama A–Z mengabaikan diakritik", () => {
    const groups = groupBookmarks(DATA, "name");
    assert.deepEqual(
      groups.map((g) => g.namaLatin),
      ["Al-Baqarah", "Āli 'Imrān", "An-Nisā`"],
    );
  });

  test("daftar kosong → kelompok kosong", () => {
    assert.deepEqual(groupBookmarks([], "number"), []);
  });
});

describe("bookmarkMatchesQuery", () => {
  const target = bm(2, "Al-Baqarah", 255);

  test("pola 2:255 persis", () => {
    assert.equal(bookmarkMatchesQuery(target, "2:255", surahNameMatches), true);
    assert.equal(bookmarkMatchesQuery(target, "2:254", surahNameMatches), false);
  });

  test("nama surah longgar", () => {
    assert.equal(bookmarkMatchesQuery(target, "baqarah", surahNameMatches), true);
    assert.equal(bookmarkMatchesQuery(target, "al baqarah", surahNameMatches), true);
  });

  test("kata terjemahan (cuplikan tersimpan)", () => {
    assert.equal(bookmarkMatchesQuery(target, "terjemahan", surahNameMatches), true);
    assert.equal(bookmarkMatchesQuery(target, "tidakada", surahNameMatches), false);
  });

  test("nomor surah & query kosong", () => {
    assert.equal(bookmarkMatchesQuery(target, "2", surahNameMatches), true);
    assert.equal(bookmarkMatchesQuery(target, "", surahNameMatches), true);
  });
});
