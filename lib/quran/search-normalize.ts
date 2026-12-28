// Normalisasi longgar untuk PENCARIAN (nama surah & kata terjemahan bookmark).
// Hanya untuk pencocokan teks — teks ayat/nama yang ditampilkan TIDAK pernah
// diubah oleh modul ini. Aman di-import Client Component (murni, tanpa window).

/**
 * Awalan artikel yang hanya dibuang bila menjadi token tersendiri, yaitu
 * terpisah oleh tanda hubung atau spasi (mis. `Al-` pada `Al-Anfāl`,
 * `ال` pada `آل عمران`). Huruf awal nama yang bukan artikel tidak dipotong:
 * `Āli 'Imrān` tetap `aliimran`, bukan `iimran`.
 */
const ARTICLE_TOKENS = new Set([
  "al",
  "el",
  "an",
  "ar",
  "as",
  "at",
  "ad",
  "az",
  "asy",
  "adh",
  "adz",
  "ath",
  "azh",
  "ash",
  "dz",
  "sy",
  "sh",
  "zh",
  "ts",
  "kh",
  "ال",
]);

/**
 * Bentuk ringkas untuk pencarian: huruf kecil, tanpa diakritik Latin
 * (ā→a, ī→i, …) dan tanpa harakat Arab, tanpa apostrof/tanda hubung/spasi.
 * Varian huruf Arab disamakan (أ/إ/آ→ا, ة→ه, ى→ي, ؤ→و, ئ→ي) agar nama Arab
 * bisa dicari tanpa harakat. Tanda baca lain dibuang.
 */
export function normalizeSearchText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "") // diakritik Latin + harakat Arab (keduanya Mn)
    .replace(/[ـ]/g, "") // tatweel Arab
    .replace(/[ʿʾʼ'‘’`´]/g, "") // ʿ ʾ ʼ ' ‘ ’ ` ´
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");
}

/** Token nama sebelum tanda hubung/spasi dibuang (untuk deteksi artikel). */
function nameTokens(name: string): string[] {
  return name
    .split(/[\s-]+/u)
    .map((token) => normalizeSearchText(token))
    .filter((token) => token.length > 0);
}

/**
 * Kunci pencarian untuk satu nama surah: bentuk penuh ternormalisasi, plus —
 * hanya bila token pertamanya artikel yang terpisah tanda hubung/spasi —
 * bentuk tanpa artikel itu. Contoh:
 * `Al-Anfāl` → `["alanfal", "anfal"]`, `Āli 'Imrān` → `["aliimran"]`.
 */
export function getSurahSearchKeys(name: string): string[] {
  const tokens = nameTokens(name);
  if (tokens.length === 0) return [];
  const keys = [tokens.join("")];
  if (tokens.length > 1 && ARTICLE_TOKENS.has(tokens[0])) {
    keys.push(tokens.slice(1).join(""));
  }
  return [...new Set(keys)];
}

/** Apakah query longgar cocok dengan nama surah ini? Query kosong = cocok. */
export function surahNameMatches(query: string, name: string): boolean {
  const q = normalizeSearchText(query);
  if (!q) return true;
  return getSurahSearchKeys(name).some((key) => key.includes(q));
}

export interface SurahSearchTarget {
  nomor: number;
  namaLatin: string;
  namaArab: string;
}

/**
 * Pencocokan query pencarian surah: nama Latin/Arab secara longgar, atau
 * nomor surah (perilaku lama: query angka cocok bila nomor mengandung angka
 * tersebut, mis. `1` → 1, 10–19, 21, …).
 */
export function matchesSurahQuery(
  query: string,
  surah: SurahSearchTarget,
): boolean {
  const q = query.trim();
  if (!q) return true;
  if (/^\d+$/.test(normalizeSearchText(q))) {
    return String(surah.nomor).includes(normalizeSearchText(q));
  }
  return (
    surahNameMatches(q, surah.namaLatin) || surahNameMatches(q, surah.namaArab)
  );
}
