import assert from "node:assert/strict";
import { describe, test } from "node:test";
import uthmaniText from "./uthmani-text.json";
import segmentsJson from "./tajweed-segments.json";
import {
  getAyatTajwidLawIndexes,
  getAyatTajwidSegments,
} from "./tajwid";
import { TAJWID_LAWS, tajwidLawIndex } from "./tajwid-colors";
import { isTajwidActive } from "./tajwid-feature";

const TEXT = uthmaniText as Record<string, string[]>;

describe("data segmen tajwid", () => {
  test("semua segmen dalam batas, urut, tidak tumpang tindih", () => {
    for (const [key, segments] of Object.entries(segmentsJson)) {
      const [surah, ayat] = key.split(":").map(Number);
      const len = [...TEXT[String(surah)][ayat - 1]].length;
      let cursor = 0;
      for (const [start, end] of segments as Array<[number, number, number, number]>) {
        assert.ok(start >= cursor && end <= len && start < end, `${key} segmen ${start}-${end}`);
        cursor = end;
      }
    }
  });

  test("20:1 tidak punya segmen (tidak ada anotasi di sumber)", () => {
    assert.equal(keyExists("20:1"), false);
    const segs = getAyatTajwidSegments(20, 1, TEXT["20"][0]);
    assert.deepEqual(segs, [{ text: TEXT["20"][0], lawIndex: null }]);
  });

  test("gabungan segmen = teks asli persis (sambungan huruf utuh)", () => {
    for (const [surah, ayat] of [[2, 5], [2, 255], [36, 58], [114, 1]] as const) {
      const plain = TEXT[String(surah)][ayat - 1];
      const joined = getAyatTajwidSegments(surah, ayat, plain)
        .map((s) => s.text)
        .join("");
      assert.equal(joined, plain);
    }
  });
});

function keyExists(key: string): boolean {
  return key in (segmentsJson as Record<string, unknown>);
}

describe("contoh hukum terpetakan (posisi huruf)", () => {
  const segText = (surah: number, ayat: number, lawId: string) => {
    const plain = TEXT[String(surah)][ayat - 1];
    const idx = tajwidLawIndex(lawId);
    return getAyatTajwidSegments(surah, ayat, plain)
      .filter((s) => s.lawIndex === idx)
      .map((s) => s.text)
      .join("|");
  };

  test("idgham bighunnah pada tanwīn bertemu mīm (2:5)", () => {
    assert.ok(segText(2, 5, "idgham-bighunnah").includes("م"));
  });

  test("iqlab menyentuh tanda iqlab (2:31)", () => {
    const t = segText(2, 31, "iqlab");
    assert.ok(t.length > 0 && (t.includes("ۢ") || t.includes("ن")));
  });

  test("ikhfa syafawi pada mīm sukun (2:8)", () => {
    assert.ok(segText(2, 8, "ikhfa-syafawi").length > 0);
  });

  test("mutaqaribain lama+ra (4:158)", () => {
    const t = segText(4, 158, "mutaqaribain");
    assert.ok(t.includes("ل") && t.includes("ر"));
  });

  test("negatif: ayat tanpa hukum aktif tidak berwarna", () => {
    // 20:1 wajib polos; hukum madd/qalqalah tidak pernah muncul (needsReview).
    assert.deepEqual(getAyatTajwidLawIndexes(20, 1), []);
    for (const law of TAJWID_LAWS) {
      assert.ok(
        !["madd", "qalqalah"].some((x) => law.id.includes(x)),
        `hukum ${law.id} seharusnya tidak aktif`,
      );
    }
  });
});

describe("gerbang aktivasi ALPHA", () => {
  const base = { settingOn: true, warningAccepted: true, textId: "uthmani" };
  test("semua syarat terpenuhi → aktif", () => {
    assert.equal(isTajwidActive(base), true);
  });
  test("kill-switch mati → tidak aktif", () => {
    assert.equal(isTajwidActive(base, false), false);
  });
  test("toggle mati / belum setuju peringatan → tidak aktif", () => {
    assert.equal(isTajwidActive({ ...base, settingOn: false }), false);
    assert.equal(isTajwidActive({ ...base, warningAccepted: false }), false);
  });
  test("MSI/IndoPak → tidak aktif (belum tersedia)", () => {
    assert.equal(isTajwidActive({ ...base, textId: "msi" }), false);
    assert.equal(isTajwidActive({ ...base, textId: "indopak" }), false);
  });
});
