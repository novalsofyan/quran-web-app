// Unduh teks Mushaf Standar Indonesia (MSI) dari API resmi Qur'an Kemenag
// (quran.kemenag.go.id, LPMQ) menjadi lib/quran/texts/msi.json dengan format
// sama seperti uthmani-text.json: Record nomor sura -> teks per ayat.
// Field `juz` per ayat dari sumber yang sama dipakai untuk memverifikasi
// batas juz MSI (lihat lib/quran/juz.ts) — skrip ini mencetaknya.
// Jalankan manual bila perlu memperbarui data: `pnpm text:msi`
import { writeFileSync } from "node:fs";
import uthmaniText from "../lib/quran/uthmani-text.json" with { type: "json" };

const API = "https://web-api.qurankemenag.net/quran-ayah";
const HEADERS = {
  "user-agent": "Mozilla/5.0",
  origin: "https://quran.kemenag.go.id",
  referer: "https://quran.kemenag.go.id/",
  accept: "application/json",
};

const result = {};
const firstAyatOfJuz = new Map();
let total = 0;
for (let surah = 1; surah <= 114; surah++) {
  const url = `${API}?surah=${surah}&start=0&limit=300`;
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) throw new Error(url + " HTTP " + res.status);
  const rows = (await res.json()).data;
  const expected = uthmaniText[String(surah)].length;
  if (rows.length !== expected) {
    throw new Error(`Jumlah ayat sura ${surah}: ${rows.length} != ${expected}`);
  }
  result[String(surah)] = rows.map((row, i) => {
    if (row.ayah !== i + 1) throw new Error(`Urutan putus di ${surah}:${row.ayah}`);
    if (!firstAyatOfJuz.has(row.juz)) {
      firstAyatOfJuz.set(row.juz, `${surah}:${row.ayah}`);
    }
    return row.arabic;
  });
  total += rows.length;
}
if (total !== 6236) throw new Error(`Total ayat ${total} != 6236`);
writeFileSync(
  new URL("../lib/quran/texts/msi.json", import.meta.url),
  JSON.stringify(result) + "\n",
);
console.log(`msi.json: 114 surah, ${total} ayat`);
console.log(
  "Batas juz MSI dari API:",
  [...firstAyatOfJuz.entries()].map(([j, pos]) => `${j}=${pos}`).join(" "),
);
