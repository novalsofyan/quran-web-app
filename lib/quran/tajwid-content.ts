// SATU sumber isi tajwid untuk legenda dan panel detail (3 bahasa):
// nama hukum, pengertian, cara baca, contoh ayat, dan label kelompok warna.
// Kalimat pengertian/cara baca mengikuti teks spesifikasi pemilik; jangan
// menambah penjelasan sendiri. Hanya hukum yang sudah aktif yang tercantum
// (Qalqalah/mad belum aktif sehingga tidak ditulis di sini). Aman di-import
// Client Component (tanpa data teks Qur'an besar).
import type { Locale } from "@/lib/i18n/dictionaries";
import type { TajwidColorIndex } from "./tajwid-colors";

export interface TajwidLawContent {
  id: string;
  color: TajwidColorIndex;
  /** Contoh ayat (1 surah:ayat) — teks diambil dari sumber teks server. */
  example: { surah: number; ayat: number };
  name: Record<Locale, string>;
  definition: Record<Locale, string>;
  howToRead: Record<Locale, string>;
}

export const TAJWID_COLOR_LABELS: Record<
  TajwidColorIndex,
  Record<Locale, string>
> = {
  0: { id: "Merah", en: "Red", ja: "赤" },
  1: { id: "Magenta", en: "Magenta", ja: "マゼンタ" },
  2: { id: "Cyan", en: "Cyan", ja: "シアン" },
  3: { id: "Hijau", en: "Green", ja: "緑" },
  4: { id: "Biru", en: "Blue", ja: "青" },
  5: { id: "Abu-abu", en: "Grey", ja: "グレー" },
};

export const TAJWID_LAW_CONTENT: TajwidLawContent[] = [
  {
    id: "idgham-bilaghunnah",
    color: 0,
    example: { surah: 56, ayat: 3 },
    name: {
      id: "Idgham bilaghunnah",
      en: "Idgham bilaghunnah",
      ja: "イドガーム・ビラーグンナ",
    },
    definition: {
      id: "Nun mati atau tanwin bertemu lam atau ra.",
      en: "Nun sakinah or tanwin meets lam or ra.",
      ja: "ヌーン・サキーヌまたはタンワインがラームまたはラーと出会う。",
    },
    howToRead: {
      id: "Lebur ke huruf berikutnya tanpa dengung.",
      en: "Merged into the following letter without ghunnah.",
      ja: "グンナなしで次の文字に融合する。",
    },
  },
  {
    id: "idgham-bighunnah",
    color: 1,
    example: { surah: 78, ayat: 26 },
    name: {
      id: "Idgham bighunnah",
      en: "Idgham bighunnah",
      ja: "イドガーム・ビグンナ",
    },
    definition: {
      id: "Nun mati atau tanwin bertemu ya, nun, mim, wawu di lain kata.",
      en: "Nun sakinah or tanwin meets ya, nun, mim, or wawu in another word.",
      ja: "ヌーン・サキーヌまたはタンワインが別の語のヤー・ヌーン・ミーム・ワーウと出会う。",
    },
    howToRead: {
      id: "Lebur dengan dengung 2 harakat.",
      en: "Merged with ghunnah for 2 harakat.",
      ja: "グンナを伴って2ハラカット融合する。",
    },
  },
  {
    id: "mutamathilain",
    color: 0,
    example: { surah: 112, ayat: 2 },
    name: {
      id: "Idgham mutamatsilain",
      en: "Idgham mutamathilain",
      ja: "イドガーム・ムタマースライン",
    },
    definition: {
      id: "Dua huruf sama, yang pertama sukun.",
      en: "Two identical letters, the first with sukun.",
      ja: "同じ文字が2つ続き、前の文字がスクーン。",
    },
    howToRead: {
      id: "Lebur menjadi satu huruf bertasydid.",
      en: "Merged into one letter with shaddah.",
      ja: "シャッダ付きの1文字に融合する。",
    },
  },
  {
    id: "mutajanisain",
    color: 0,
    example: { surah: 27, ayat: 22 },
    name: {
      id: "Idgham mutajanisain",
      en: "Idgham mutajanisain",
      ja: "イドガーム・ムタジャーニサイン",
    },
    definition: {
      id: "Makhraj sama, sifat berbeda.",
      en: "Same articulation point (makhraj), different characteristics (sifat).",
      ja: "マフラジ（調音点）は同じで、シファト（性質）が異なる。",
    },
    howToRead: {
      id: "Lebur ke huruf kedua; rincian tiap pasangan mengikuti talaqqi.",
      en: "Merged into the second letter; details of each pair follow talaqqi.",
      ja: "2つ目の文字に融合する。各組み合わせの詳細はタラッキーに従う。",
    },
  },
  {
    id: "mutaqaribain",
    color: 0,
    example: { surah: 77, ayat: 20 },
    name: {
      id: "Idgham mutaqaribain",
      en: "Idgham mutaqaribain",
      ja: "イドガーム・ムタカーリバイン",
    },
    definition: {
      id: "Lam bertemu ra, atau qaf bertemu kaf.",
      en: "Lam meets ra, or qaf meets kaf.",
      ja: "ラームがラーと、またはカーフがカーフと出会う。",
    },
    howToRead: {
      id: "Lebur ke huruf kedua.",
      en: "Merged into the second letter.",
      ja: "2つ目の文字に融合する。",
    },
  },
  {
    id: "idgham-mimi",
    color: 1,
    example: { surah: 26, ayat: 60 },
    name: {
      id: "Idgham mimi",
      en: "Idgham mimi",
      ja: "イドガーム・ミーミー",
    },
    definition: {
      id: "Mim sukun bertemu mim.",
      en: "Mim sakinah meets mim.",
      ja: "スクーンのミームがミームと出会う。",
    },
    howToRead: {
      id: "Lebur dengan dengung 2 harakat.",
      en: "Merged with ghunnah for 2 harakat.",
      ja: "グンナを伴って2ハラカット融合する。",
    },
  },
  {
    id: "ghunnah",
    color: 1,
    example: { surah: 74, ayat: 21 },
    name: { id: "Ghunnah", en: "Ghunnah", ja: "グンナ" },
    definition: {
      id: "Nun atau mim bertasydid.",
      en: "Nun or mim with shaddah.",
      ja: "ヌーンまたはミームにシャッダがある。",
    },
    howToRead: {
      id: "Dengung 2 harakat.",
      en: "Ghunnah for 2 harakat.",
      ja: "2ハラカットのグンナ。",
    },
  },
  {
    id: "iqlab",
    color: 2,
    example: { surah: 80, ayat: 16 },
    name: { id: "Iqlab", en: "Iqlab", ja: "イクラーブ" },
    definition: {
      id: "Nun mati atau tanwin bertemu ba.",
      en: "Nun sakinah or tanwin meets ba.",
      ja: "ヌーン・サキーヌまたはタンワインがバーと出会う。",
    },
    howToRead: {
      id: "Ubah menjadi bunyi mim, dengung 2 harakat.",
      en: "Changed into the sound of mim, with ghunnah for 2 harakat.",
      ja: "ミームの音に変え、2ハラカットのグンナ。",
    },
  },
  {
    id: "ikhfa-haqiqi",
    color: 3,
    example: { surah: 74, ayat: 2 },
    name: {
      id: "Ikhfa' haqiqi",
      en: "Ikhfa' haqiqi",
      ja: "イフアー・ハキーキー",
    },
    definition: {
      id: "Nun mati atau tanwin bertemu 15 huruf ikhfa.",
      en: "Nun sakinah or tanwin meets 15 ikhfa letters.",
      ja: "ヌーン・サキーヌまたはタンワインが15のイフアー文字と出会う。",
    },
    howToRead: {
      id: "Samarkan dengan dengung 2 harakat.",
      en: "Pronounced faintly with ghunnah for 2 harakat.",
      ja: "2ハラカットのグンナを伴ってかすめる。",
    },
  },
  {
    id: "ikhfa-syafawi",
    color: 3,
    example: { surah: 79, ayat: 14 },
    name: {
      id: "Ikhfa' syafawi",
      en: "Ikhfa' syafawi",
      ja: "イフアー・シャファウィー",
    },
    definition: {
      id: "Mim sukun bertemu ba.",
      en: "Mim sakinah meets ba.",
      ja: "スクーンのミームがバーと出会う。",
    },
    howToRead: {
      id: "Samarkan di bibir dengan dengung 2 harakat.",
      en: "Pronounced faintly at the lips with ghunnah for 2 harakat.",
      ja: "唇でかすめ、2ハラカットのグンナ。",
    },
  },
];

const CONTENT_BY_ID = new Map(
  TAJWID_LAW_CONTENT.map((content) => [content.id, content]),
);

export function getTajwidLawContent(
  lawId: string,
): TajwidLawContent | undefined {
  return CONTENT_BY_ID.get(lawId);
}

/** Kelompokkan konten hukum per indeks warna (urut warna 0..5). */
export function groupTajwidContentByColor(): Array<{
  color: TajwidColorIndex;
  laws: TajwidLawContent[];
}> {
  const groups: Array<{ color: TajwidColorIndex; laws: TajwidLawContent[] }> =
    [];
  for (const content of TAJWID_LAW_CONTENT) {
    const group = groups.find((g) => g.color === content.color);
    if (group) group.laws.push(content);
    else groups.push({ color: content.color, laws: [content] });
  }
  return groups.sort((a, b) => a.color - b.color);
}
