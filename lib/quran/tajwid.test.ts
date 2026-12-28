import assert from "node:assert/strict";
import { describe, test } from "node:test";
import uthmaniText from "./uthmani-text.json";
import segmentsJson from "./tajweed-segments.json";
import {
  getAyatTajwidLawIndexes,
  getAyatTajwidSegments,
} from "./tajwid";
import { TAJWID_LAWS, tajwidLawIndex } from "./tajwid-colors";
import {
  groupTajwidContentByColor,
  TAJWID_LAW_CONTENT,
  getTajwidLawContent,
} from "./tajwid-content";
import { buildTajwidReportMailto } from "./tajwid-report";
import { isTajwidActive } from "./tajwid-feature";

const TEXT = uthmaniText as Record<string, string[]>;

describe("data segmen tajwid", () => {
  test("semua segmen dalam batas, urut, tidak tumpang tindih", () => {
    for (const [key, segments] of Object.entries(segmentsJson)) {
      const [surah, ayat] = key.split(":").map(Number);
      const len = [...TEXT[String(surah)][ayat - 1]].length;
      let cursor = 0;
      for (const segment of segments as Array<number[]>) {
        const [start, end] = segment;
        assert.ok(start >= cursor && end <= len && start < end, `${key} segmen ${start}-${end}`);
        assert.ok(segment.length >= 4, `${key} tanpa indeks hukum`);
        cursor = end;
      }
    }
  });

  test("20:1 tidak punya segmen (tidak ada anotasi di sumber)", () => {
    assert.equal(keyExists("20:1"), false);
    const segs = getAyatTajwidSegments(20, 1, TEXT["20"][0]);
    assert.deepEqual(segs, [
      { text: TEXT["20"][0], color: null, lawIndexes: [] },
    ]);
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
      .filter((s) => s.lawIndexes.includes(idx))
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

  test("segmen bisa memuat lebih dari satu hukum (2:5: bighunnah + ghunnah)", () => {
    const segs = getAyatTajwidSegments(2, 5, TEXT["2"][4]);
    const multi = segs.filter((s) => s.lawIndexes.length > 1);
    assert.ok(multi.length > 0);
    assert.ok(
      multi.some(
        (s) =>
          s.lawIndexes.includes(tajwidLawIndex("idgham-bighunnah")) &&
          s.lawIndexes.includes(tajwidLawIndex("ghunnah")),
      ),
    );
  });

  test("warna iqlab cyan (2), terpisah dari biru qalqalah (4)", () => {
    const iqlab = TAJWID_LAWS[tajwidLawIndex("iqlab")];
    assert.equal(iqlab.color, 2);
    assert.equal(TAJWID_LAW_CONTENT.find((c) => c.id === "iqlab")?.color, 2);
    assert.equal(
      TAJWID_LAWS.some((l) => l.color === 4),
      false,
      "belum ada hukum biru aktif (qalqalah nonaktif)",
    );
  });

  test("konten tiap hukum aktif lengkap 3 bahasa & contoh ayatnya mengandung hukum itu", () => {
    for (const law of TAJWID_LAWS) {
      const content = getTajwidLawContent(law.id);
      assert.ok(content, `konten ${law.id} hilang`);
      assert.equal(content.color, law.color);
      for (const lang of ["id", "en", "ja"] as const) {
        assert.ok(content.name[lang].length > 0, `nama ${law.id} ${lang}`);
        assert.ok(
          content.definition[lang].length > 0,
          `pengertian ${law.id} ${lang}`,
        );
        assert.ok(
          content.howToRead[lang].length > 0,
          `cara baca ${law.id} ${lang}`,
        );
      }
      const plain =
        TEXT[String(content.example.surah)][content.example.ayat - 1];
      const found = getAyatTajwidSegments(
        content.example.surah,
        content.example.ayat,
        plain,
      ).some((s) => s.lawIndexes.includes(tajwidLawIndex(law.id)));
      assert.ok(found, `contoh ${law.id} tidak memuat hukum tersebut`);
    }
  });

  test("mutajanisain: makhraj sama, sifat berbeda", () => {
    assert.equal(
      getTajwidLawContent("mutajanisain")?.definition.id,
      "Makhraj sama, sifat berbeda.",
    );
  });

  test("legenda dikelompokkan per warna: merah, magenta, cyan, hijau", () => {
    const groups = groupTajwidContentByColor();
    assert.deepEqual(
      groups.map((g) => g.color),
      [0, 1, 2, 3],
    );
    assert.ok(groups.every((g) => g.laws.length > 0));
  });

  test("mailto laporan berisi surah, ayat, dan hukum", () => {
    const url = buildTajwidReportMailto({
      nomorSurat: 2,
      namaLatin: "Al-Baqarah",
      nomorAyat: 5,
      lawNames: ["Idgham bighunnah", "Ghunnah"],
    });
    assert.ok(url.startsWith("mailto:novalsofyan.business@gmail.com?"));
    const decoded = decodeURIComponent(url);
    assert.ok(decoded.includes("Al-Baqarah (2)"));
    assert.ok(decoded.includes("Ayat: 5"));
    assert.ok(decoded.includes("Idgham bighunnah, Ghunnah"));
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
