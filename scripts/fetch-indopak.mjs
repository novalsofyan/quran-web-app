// Unduh teks IndoPak (Hanafi) dari API Quran Foundation (sumber data QUL /
// Quran.com: field `text_indopak`, teks tidak diubah) menjadi
// lib/quran/texts/indopak.json dengan format sama seperti uthmani-text.json:
// Record nomor sura -> teks per ayat (indeks = nomor ayat - 1).
// Jalankan manual bila perlu memperbarui data: `pnpm text:indopak`
import { writeFileSync } from "node:fs";
import uthmaniText from "../lib/quran/uthmani-text.json" with { type: "json" };

const API = "https://api.quran.com/api/v4/verses/by_chapter";

async function fetchChapter(nomorSurat) {
  const ayat = [];
  let page = 1;
  for (;;) {
    const url = `${API}/${nomorSurat}?fields=text_indopak&per_page=300&page=${page}`;
    const res = await fetch(url, {
      headers: { "user-agent": "Mozilla/5.0", accept: "application/json" },
    });
    if (!res.ok) throw new Error(url + " HTTP " + res.status);
    const body = await res.json();
    for (const v of body.verses) {
      if (v.verse_number !== ayat.length + 1) {
        throw new Error(`Urutan ayat putus di ${nomorSurat}:${v.verse_number}`);
      }
      ayat.push(v.text_indopak);
    }
    if (page >= body.pagination.total_pages) break;
    page++;
  }
  return ayat;
}

const result = {};
let total = 0;
for (let surah = 1; surah <= 114; surah++) {
  result[String(surah)] = await fetchChapter(surah);
  const expected = uthmaniText[String(surah)].length;
  if (result[String(surah)].length !== expected) {
    throw new Error(
      `Jumlah ayat sura ${surah}: ${result[String(surah)].length} != ${expected}`,
    );
  }
  total += result[String(surah)].length;
}
if (total !== 6236) throw new Error(`Total ayat ${total} != 6236`);
writeFileSync(
  new URL("../lib/quran/texts/indopak.json", import.meta.url),
  JSON.stringify(result) + "\n",
);
console.log(`indopak.json: 114 surah, ${total} ayat`);
