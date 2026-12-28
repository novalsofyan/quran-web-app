import assert from "node:assert/strict";
import { describe, test } from "node:test";
import uthmaniText from "./uthmani-text.json";
import {
  countJuzAyat,
  getJuzIndex,
  getJuzSegments,
  type QuranTextKind,
} from "./juz";

const TEXT_BY_SURA = uthmaniText as Record<string, string[]>;
const jumlahAyat = (n: number) => TEXT_BY_SURA[String(n)]?.length ?? 0;

for (const kind of ["madinah", "indopak"] as QuranTextKind[]) {
  describe(`juz ${kind}`, () => {
    test("gabungan 30 juz = 6.236 ayat, tanpa ganda/hilang, urut", () => {
      const seen = new Set<string>();
      let total = 0;
      let lastSurah = 0;
      let lastAyat = 0;
      for (let juz = 1; juz <= 30; juz++) {
        const segments = getJuzSegments(kind, juz, jumlahAyat);
        for (const seg of segments) {
          for (let a = seg.fromAyat; a <= seg.toAyat; a++) {
            const key = `${seg.nomorSurat}:${a}`;
            assert.equal(seen.has(key), false, `ganda: ${key}`);
            seen.add(key);
            assert.ok(
              seg.nomorSurat > lastSurah ||
                (seg.nomorSurat === lastSurah && a === lastAyat + 1),
              `lompat pada ${key} setelah ${lastSurah}:${lastAyat}`,
            );
            lastSurah = seg.nomorSurat;
            lastAyat = a;
            total++;
          }
        }
      }
      assert.equal(total, 6236);
      assert.equal(lastSurah, 114);
      assert.equal(lastAyat, jumlahAyat(114));
    });

    test("juz 30 memuat 37 surah (78–114)", () => {
      const segments = getJuzSegments(kind, 30, jumlahAyat);
      assert.equal(segments.length, 37);
      assert.deepEqual(segments[0], { nomorSurat: 78, fromAyat: 1, toAyat: 40 });
      assert.deepEqual(segments[36], { nomorSurat: 114, fromAyat: 1, toAyat: 6 });
    });

    test("batas awal sesuai daftar mushaf Madinah", () => {
      assert.deepEqual(getJuzSegments(kind, 2, jumlahAyat)[0], {
        nomorSurat: 2,
        fromAyat: kind === "madinah" ? 142 : 142,
        toAyat: 252,
      });
      assert.equal(getJuzIndex(kind, 2, 141), 1);
      assert.equal(getJuzIndex(kind, 2, 142), 2);
      assert.equal(getJuzIndex(kind, 114, 6), 30);
    });
  });
}

describe("perbedaan IndoPak dari Madinah", () => {
  const cases: Array<[number, number, number]> = [
    // juz, surah, ayat awal IndoPak
    [4, 3, 92],
    [7, 5, 83],
    [11, 9, 94],
    [14, 15, 2],
    [20, 27, 60],
    [21, 29, 45],
    [23, 36, 22],
  ];
  for (const [juz, surah, ayat] of cases) {
    test(`juz ${juz} mulai ${surah}:${ayat}`, () => {
      assert.deepEqual(getJuzSegments("indopak", juz, jumlahAyat)[0], {
        nomorSurat: surah,
        fromAyat: ayat,
        toAyat: getJuzSegments("indopak", juz, jumlahAyat)[0].toAyat,
      });
      const madinahFirst = getJuzSegments("madinah", juz, jumlahAyat)[0];
      assert.notDeepEqual(
        { s: surah, a: ayat },
        { s: madinahFirst.nomorSurat, a: madinahFirst.fromAyat },
      );
      assert.equal(
        countJuzAyat(getJuzSegments("madinah", juz, jumlahAyat)) > 0,
        true,
      );
    });
  }
});
