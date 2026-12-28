import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  getAyatText,
  getJumlahAyatForText,
  getTotalAyatForText,
  juzKindForText,
} from "./quran-text";
import { countJuzAyat, getJuzSegments } from "./juz";
import { QURAN_TEXT_IDS } from "./text-choice";

describe("registry teks mushaf", () => {
  for (const textId of QURAN_TEXT_IDS) {
    test(`${textId}: 114 surah, 6.236 ayat, setiap ayat ada`, () => {
      for (let surah = 1; surah <= 114; surah++) {
        const count = getJumlahAyatForText(textId, surah);
        assert.ok(count > 0, `surah ${surah} kosong`);
        for (let ayat = 1; ayat <= count; ayat++) {
          const text = getAyatText(textId, surah, ayat);
          assert.ok(text && text.length > 0, `${surah}:${ayat} kosong`);
        }
      }
      assert.equal(getTotalAyatForText(textId), 6236);
    });

    test(`${textId}: gabungan 30 juz menutup 6.236 ayat`, () => {
      const kind = juzKindForText(textId);
      let total = 0;
      for (let juz = 1; juz <= 30; juz++) {
        total += countJuzAyat(
          getJuzSegments(kind, juz, (n) => getJumlahAyatForText(textId, n)),
        );
      }
      assert.equal(total, 6236);
    });
  }

  test("basmalah hanya di dalam teks 1:1 (7 ayat Al-Fatihah)", () => {
    assert.equal(getJumlahAyatForText("msi", 1), 7);
    assert.equal(getJumlahAyatForText("indopak", 1), 7);
    assert.ok((getAyatText("msi", 1, 1) ?? "").length > 0);
    assert.ok((getAyatText("indopak", 1, 1) ?? "").length > 0);
  });
});
