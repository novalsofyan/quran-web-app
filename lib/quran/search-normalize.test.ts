import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  getSurahSearchKeys,
  matchesSurahQuery,
  normalizeSearchText,
  surahNameMatches,
} from "./search-normalize";

// Nama persis dari API QuranEnc (sowar_names iso_code=id/ar).
const AN_NISA = { nomor: 4, namaLatin: "An-Nisā`", namaArab: "النساء" };
const AL_ANFAL = { nomor: 8, namaLatin: "Al-Anfāl", namaArab: "الأنفال" };
const AL_ANAM = { nomor: 6, namaLatin: "Al-An'ām", namaArab: "الأنعام" };
const ALI_IMRAN = { nomor: 3, namaLatin: "Āli 'Imrān", namaArab: "آل عمران" };
const AL_ALAQ = { nomor: 96, namaLatin: "Al-'Alaq", namaArab: "العلق" };
const AL_FATIHAH = { nomor: 1, namaLatin: "Al-Fātihah", namaArab: "الفاتحة" };

describe("normalizeSearchText", () => {
  test("huruf besar, diakritik, apostrof, tanda hubung, spasi diabaikan", () => {
    assert.equal(normalizeSearchText("An-Nisā`"), "annisa");
    assert.equal(normalizeSearchText("Āli 'Imrān"), "aliimran");
    assert.equal(normalizeSearchText("  AL  BAQARAH "), "albaqarah");
  });

  test("Arab bisa dicari tanpa harakat & varian huruf disamakan", () => {
    assert.equal(normalizeSearchText("النِّسَاء"), "النساء");
    assert.equal(normalizeSearchText("الفاتحة"), "الفاتحه");
    assert.equal(normalizeSearchText("الأَنفال"), "الانفال");
  });
});

describe("penggalan artikel: hanya bila token tersendiri", () => {
  test("Al-Anfāl: artikel Al- terpisah tanda hubung → kunci anfal", () => {
    assert.deepEqual(getSurahSearchKeys(AL_ANFAL.namaLatin), [
      "alanfal",
      "anfal",
    ]);
  });

  test("Al-An'ām: artikel dibuang sebagai token, bukan huruf awal", () => {
    assert.deepEqual(getSurahSearchKeys(AL_ANAM.namaLatin), [
      "alanam",
      "anam",
    ]);
  });

  test("Āli 'Imrān: 'Ali' bukan artikel, tidak dipotong jadi iimran", () => {
    assert.deepEqual(getSurahSearchKeys(ALI_IMRAN.namaLatin), ["aliimran"]);
  });

  test("Al-'Alaq: artikel Al- terpisah tanda hubung → kunci alaq", () => {
    assert.deepEqual(getSurahSearchKeys(AL_ALAQ.namaLatin), [
      "alalaq",
      "alaq",
    ]);
  });

  test("Arab: آل عمران terpisah spasi → عمران; النساء satu kata tidak dipotong", () => {
    assert.deepEqual(getSurahSearchKeys(ALI_IMRAN.namaArab), [
      "العمران",
      "عمران",
    ]);
    assert.deepEqual(getSurahSearchKeys(AN_NISA.namaArab), ["النساء"]);
  });
});

describe("matchesSurahQuery — kasus wajib An-Nisā'", () => {
  for (const q of ["annisa", "an-nisa", "an nisa", "nisa", "An-Nisā'"]) {
    test(`"${q}" menemukan An-Nisā'`, () => {
      assert.equal(matchesSurahQuery(q, AN_NISA), true);
    });
  }
});

describe("matchesSurahQuery — nama khusus", () => {
  test("Al-Anfāl ditemukan oleh anfal / al-anfal / alanfal", () => {
    for (const q of ["anfal", "al-anfal", "alanfal", "Al-Anfāl"]) {
      assert.equal(matchesSurahQuery(q, AL_ANFAL), true, q);
    }
  });

  test("Al-An'ām ditemukan oleh anam / an'am / al-anam", () => {
    for (const q of ["anam", "an'am", "al-anam", "alanam"]) {
      assert.equal(matchesSurahQuery(q, AL_ANAM), true, q);
    }
  });

  test("Āli 'Imrān ditemukan oleh ali imran / ali'imran, bukan potongan huruf", () => {
    for (const q of ["ali imran", "ali'imran", "aliimran", "Āli 'Imrān"]) {
      assert.equal(matchesSurahQuery(q, ALI_IMRAN), true, q);
    }
    // Kunci hasil potongan huruf awal ("iimran") tidak boleh dibuat.
    assert.equal(
      getSurahSearchKeys(ALI_IMRAN.namaLatin).includes("iimran"),
      false,
    );
    assert.equal(surahNameMatches("aliimran", ALI_IMRAN.namaLatin), true);
  });

  test("Al-'Alaq ditemukan oleh alaq / alalaq / al-'alaq", () => {
    for (const q of ["alaq", "alalaq", "al-'alaq", "Al-'Alaq"]) {
      assert.equal(matchesSurahQuery(q, AL_ALAQ), true, q);
    }
  });

  test("Arab tanpa harakat menemukan surah", () => {
    assert.equal(matchesSurahQuery("العلق", AL_ALAQ), true);
    assert.equal(matchesSurahQuery("النساء", AN_NISA), true);
    assert.equal(matchesSurahQuery("فاتحه", AL_FATIHAH), true);
  });

  test("nomor tetap berfungsi (perilaku lama)", () => {
    assert.equal(matchesSurahQuery("96", AL_ALAQ), true);
    assert.equal(matchesSurahQuery("9", AL_ALAQ), true);
    assert.equal(matchesSurahQuery("7", AL_ALAQ), false);
  });

  test("query kosong cocok semua; nama asing tidak cocok", () => {
    assert.equal(matchesSurahQuery("", AL_ANFAL), true);
    assert.equal(matchesSurahQuery("   ", AL_ANFAL), true);
    assert.equal(matchesSurahQuery("xyzqq", AL_ANFAL), false);
    assert.equal(matchesSurahQuery("annisa", AL_ANFAL), false);
  });
});
