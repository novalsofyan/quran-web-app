// Bangun data tajwid warna ALPHA dari quran-ws/quran-tajweed (pin commit
// 1cc0753e1ffce2065604b9c5c903498d413ee6fc):
// 1. Verifikasi teks editions/uthmani-hafs.json cocok dengan teks repo
//    (lib/quran/uthmani-text.json) untuk 6.236 ayat — hanya beda jenis spasi
//    pada posisi yang sama yang boleh; selain itu skrip GAGAL (stop).
// 2. Petakan rule ID ke kelompok warna Kemenag (Bab II), buang aturan
//    needsReview dan disputed, haluskan kasus gabungan per huruf pengikut.
// 3. Cek posisi huruf secara INDEPENDEN dari anotasi (huruf fokus harus
//    cocok dengan bunyi hukumnya) — ini bukan bukti akurasi tafsir, hanya
//    konsistensi posisi; semua hukum tetap "belum diperiksa guru".
// 4. Keluarkan segmen ringkas server-only lib/quran/tajweed-segments.json
//    + lib/quran/tajweed-laws.json, dan laporan docs/tajwid-coverage.md.
// Jalankan manual: `pnpm tajweed:build` (butuh git + jaringan).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const PIN = "1cc0753e1ffce2065604b9c5c903498d413ee6fc";
const REPO = "https://github.com/quran-ws/quran-tajweed";
const root = new URL("..", import.meta.url).pathname;

const tmp = mkdtempSync(join(tmpdir(), "quran-tajweed-"));
execFileSync("git", ["clone", "--quiet", REPO, tmp]);
execFileSync("git", ["-C", tmp, "checkout", "--quiet", PIN]);

const readJson = (p) => JSON.parse(readFileSync(join(tmp, p), "utf8"));
const edition = readJson("editions/uthmani-hafs.json").ayahs;
const ann = readJson("packages/annotations/uthmani-hafs.json");
const rulesDoc = readJson("packages/rules/rules.json");
const rulesById = new Map(rulesDoc.rules.map((r) => [r.id, r]));
const repoText = JSON.parse(
  readFileSync(join(root, "lib/quran/uthmani-text.json"), "utf8"),
);

// --- 1. Gerbang verifikasi teks -------------------------------------------
for (let surah = 1; surah <= 114; surah++) {
  const ayatList = repoText[String(surah)];
  if (!ayatList) throw new Error(`Sura ${surah} hilang dari teks repo`);
  ayatList.forEach((repoAyat, i) => {
    const key = `${surah}:${i + 1}`;
    const edAyat = edition[key];
    if (edAyat === undefined) throw new Error(`Edisi sumber hilang: ${key}`);
    const same =
      edAyat.length === repoAyat.length &&
      [...edAyat].every((c, j) => {
        const rc = [...repoAyat][j];
        return c === rc || (/\s/u.test(c) && /\s/u.test(rc));
      });
    if (!same) {
      throw new Error(
        `Teks beda di luar jenis spasi pada ${key} — berhenti (offset tidak aman)`,
      );
    }
  });
}
console.log("Verifikasi teks: 6.236 ayat cocok (selisih hanya jenis spasi).");

// --- Hukum Kemenag aktif ---------------------------------------------------
const LAWS = [
  { id: "idgham-bilaghunnah", color: 0 },
  { id: "idgham-bighunnah", color: 1 },
  { id: "mutamathilain", color: 0 },
  { id: "mutajanisain", color: 0 },
  { id: "mutaqaribain", color: 0 },
  { id: "idgham-mimi", color: 1 },
  { id: "ghunnah", color: 1 },
  { id: "iqlab", color: 2 },
  { id: "ikhfa-haqiqi", color: 3 },
  { id: "ikhfa-syafawi", color: 3 },
];
const lawIndex = new Map(LAWS.map((l, i) => [l.id, i]));

// Huruf dasar (abaikan harakat): huruf pertama & kedua dari code point range.
function baseLetters(chars, from, to) {
  const out = [];
  for (let i = from; i < to && out.length < 2; i++) {
    if (/^\p{L}$/u.test(chars[i])) out.push(chars[i]);
  }
  return out;
}
const hasShadda = (chars, from, to) => chars.slice(from, to).includes("ّ");

// Nūn sākinah: huruf pertama ن dan berikutnya sukun eksplisit, spasi, atau
// akhir rentang (teks Utsmani sering menulis نْ tanpa tanda sukun cetak).
function isNoonSakinahStart(chars, from, to) {
  for (let i = from; i < to; i++) {
    if (/^\p{L}$/u.test(chars[i])) {
      if (chars[i] !== "ن") return false;
      // Sakinah bila tidak ada harakat vokal (fathah/dammah/kasrah) pada ن
      // sebelum huruf berikutnya — mencakup sukun ۢ iqlab maupun tanpa tanda.
      for (let j = i + 1; j < to; j++) {
        const c = chars[j];
        if (c === "َ" || c === "ُ" || c === "ِ") return false;
        if (/^\p{L}$/u.test(c) || c === " ") break;
      }
      return true;
    }
  }
  return false;
}

// Tanwīn sebelum huruf kedua: ً ٌ ٍ, atau ٗ (U+0657) yang pada ejaan
// Utsmani ini membawa tanwīn fath (mis. هُدٗى).
function hasTanweenBeforeSecond(chars, s, e, fs) {
  let secondIdx = e;
  let seen = 0;
  for (let i = s; i < e; i++) {
    if (/^\p{L}$/u.test(chars[i])) {
      seen++;
      if (seen === 2) {
        secondIdx = i;
        break;
      }
    }
  }
  // ً ٌ ٍ baku; pada ejaan Utsmani ini tanwīn juga ditulis ٗ (fath), ٞ (damm),
  // ٖ (kasr) — semuanya sebelum huruf kedua.
  return chars
    .slice(fs, secondIdx)
    .some((c) =>
      ["ً", "ٌ", "ٍ", "ٗ", "ٞ", "ٖ", "ۢ", "ۭ", "ۡ"].includes(c),
    );
}

const noonOrTanween = (chars, s, e, fs, fe) =>
  isNoonSakinahStart(chars, fs, fe) ||
  hasTanweenBeforeSecond(chars, s, e, fs);

// Kembalikan indeks hukum aktif untuk satu span, atau null bila tidak
// dipetakan / dikecualikan. `chars` = code point ayat versi repo.
function mapSpan(ruleId, chars, s, e) {
  const rule = rulesById.get(ruleId);
  if (!rule || rule.needsReview || rule.status === "disputed") return null;
  const h = rule.hukum;
  const bases = baseLetters(chars, s, e);
  const second = bases[1];
  if (h.startsWith("idgham-bila-ghunnah")) {
    return second === "ل" || second === "ر" ? lawIndex.get("idgham-bilaghunnah") : null;
  }
  if (h.startsWith("idgham-kamil")) {
    // Kamil ke م/ن disertai ghunnah (magenta), ke ل/ر tanpa ghunnah (merah).
    return second === "م" || second === "ن"
      ? lawIndex.get("idgham-bighunnah")
      : lawIndex.get("idgham-bilaghunnah");
  }
  if (h.startsWith("idgham-bi-ghunnah") || h.startsWith("idgham-naqis")) {
    return lawIndex.get("idgham-bighunnah");
  }
  if (h === "mutamathilain-idgham-kamil") {
    if (ruleId === "mutamathilain-idgham-kamil.24") return lawIndex.get("idgham-mimi"); // م+م
    if (ruleId === "mutamathilain-idgham-kamil.25") return lawIndex.get("idgham-bighunnah"); // ن+ن
    return bases[0] && bases[0] === bases[1] ? lawIndex.get("mutamathilain") : null;
  }
  if (h === "mutajanisain-idgham-naqis") return lawIndex.get("mutajanisain");
  if (h === "mutaqaribain-idgham-kamil") {
    const ok =
      (bases[0] === "ل" && bases[1] === "ر") ||
      (bases[0] === "ق" && bases[1] === "ك");
    return ok ? lawIndex.get("mutaqaribain") : null;
  }
  if (h === "idgham-shafawi-meem") return lawIndex.get("idgham-mimi");
  if (h === "noon-mushaddadah" || h === "meem-mushaddadah") {
    return lawIndex.get("ghunnah");
  }
  if (h.startsWith("iqlab")) return lawIndex.get("iqlab");
  if (h.startsWith("ikhfa-haqiqi")) return lawIndex.get("ikhfa-haqiqi");
  if (h === "ikhfa-shafawi-meem" || h === "mutajanisain-ikhfa-shafawi") {
    return lawIndex.get("ikhfa-syafawi");
  }
  return null;
}

// Cek huruf independen: posisi fokus harus benar-benar memuat huruf hukum
// itu (mis. ikhfa syafawi: مْ pada fokus, ب setelahnya dalam span penuh).
function independentCheck(lawId, chars, s, e, fs, fe) {
  const focusBases = baseLetters(chars, fs, fe);
  const bases = baseLetters(chars, s, e);
  switch (lawId) {
    case "idgham-bilaghunnah":
    case "idgham-bighunnah":
      return noonOrTanween(chars, s, e, fs, fe);
    case "mutamathilain":
      return bases[0] && bases[0] === bases[1];
    case "mutajanisain":
      return bases[0] === "ط" && bases[1] === "ت";
    case "mutaqaribain":
      return (
        (bases[0] === "ل" && bases[1] === "ر") ||
        (bases[0] === "ق" && bases[1] === "ك")
      );
    case "idgham-mimi":
      return bases[0] === "م" && bases[1] === "م";
    case "ghunnah":
      return (
        (focusBases[0] === "ن" || focusBases[0] === "م") &&
        hasShadda(chars, fs, fe)
      );
    case "iqlab":
      return noonOrTanween(chars, s, e, fs, fe) && bases[1] === "ب";
    case "ikhfa-haqiqi":
      return noonOrTanween(chars, s, e, fs, fe);
    case "ikhfa-syafawi":
      return focusBases[0] === "م" && bases[1] === "ب";
    default:
      return false;
  }
}

const priorityOf = (lawId) =>
  lawId === "ghunnah" ? 3 : lawId === "mutamathilain" || lawId === "mutajanisain" ||
      lawId === "mutaqaribain" || lawId === "idgham-mimi" || lawId === "ikhfa-syafawi"
    ? 1
    : 2;

// --- 2+3. Pemetaan, cek independen, resolusi overlap ----------------------
const output = {};
const stats = {
  displayed: LAWS.map(() => 0),
  excludedNeedsReview: new Map(),
  excludedDisputed: new Map(),
  failedIndependent: new Map(),
  unmapped: new Map(),
};
const bump = (map, key) => map.set(key, (map.get(key) ?? 0) + 1);
const examples = LAWS.map(() => []);

for (const [key, spans] of Object.entries(ann.spans)) {
  const [surah, ayat] = key.split(":").map(Number);
  const text = repoText[String(surah)]?.[ayat - 1];
  if (!text) throw new Error(`Ayat tidak ada di teks repo: ${key}`);
  const chars = [...text];
  // Per code point: hukum pemenang (penentu warna) + SEMUA hukum aktif yang
  // menutupi posisi itu (untuk panel detail saat huruf diklik).
  const cells = Array.from({ length: chars.length }, () => ({
    prio: Infinity,
    winner: -1,
    laws: new Set(),
  }));
  for (const span of spans) {
    const [s, e, ruleIdx, fs0, fe0] = span;
    const fs = fs0 ?? s;
    const fe = fe0 ?? e;
    if (fs < 0 || fe > chars.length || fs >= fe) {
      throw new Error(`Offset di luar teks ${key}: ${JSON.stringify(span)}`);
    }
    const ruleId = ann.ruleIds[ruleIdx];
    const rule = rulesById.get(ruleId);
    const lawIdx = mapSpan(ruleId, chars, s, e);
    if (lawIdx === null) {
      if (rule?.needsReview) bump(stats.excludedNeedsReview, rule.hukum);
      else if (rule?.status === "disputed") bump(stats.excludedDisputed, rule.hukum);
      else bump(stats.unmapped, rule?.hukum ?? ruleId);
      continue;
    }
    if (!independentCheck(LAWS[lawIdx].id, chars, s, e, fs, fe)) {
      bump(stats.failedIndependent, ruleId);
      continue;
    }
    const prio = priorityOf(LAWS[lawIdx].id);
    for (let i = fs; i < fe; i++) {
      const cell = cells[i];
      if (prio < cell.prio) {
        cell.prio = prio;
        cell.winner = lawIdx;
      }
      cell.laws.add(lawIdx);
    }
  }
  const segments = [];
  let start = -1;
  let curSig = null;
  for (let i = 0; i <= chars.length; i++) {
    const cell = i < chars.length ? cells[i] : null;
    const sig =
      cell && cell.winner >= 0
        ? `${cell.winner}|${[...cell.laws].sort((a, b) => a - b).join(",")}`
        : "";
    if (sig !== curSig) {
      if (start >= 0 && curSig) {
        const prev = cells[start];
        const laws = [...prev.laws].sort((a, b) => a - b);
        // [start, end, warna, ...indeks hukum aktif (semua)]
        segments.push([start, i, LAWS[prev.winner].color, ...laws]);
        stats.displayed[prev.winner]++;
        if (examples[prev.winner].length < 3) {
          examples[prev.winner].push({
            ayat: key,
            teks: chars.slice(start, i).join(""),
            konteks: chars.slice(Math.max(0, start - 2), Math.min(chars.length, i + 2)).join(""),
          });
        }
      }
      start = i;
      curSig = sig;
    }
  }
  if (segments.length) output[key] = segments;
}

writeFileSync(
  join(root, "lib/quran/tajweed-segments.json"),
  JSON.stringify(output) + "\n",
);
writeFileSync(
  join(root, "lib/quran/tajweed-laws.json"),
  JSON.stringify(LAWS) + "\n",
);

// --- 4. Laporan cakupan ------------------------------------------------------
const hukumLabel = new Map(rulesDoc.hukums.map((h) => [h.id, h.label.ar]));
const lines = [];
lines.push("# Cakupan tajwid warna ALPHA per hukum Kemenag");
lines.push("");
lines.push(`Sumber: quran-ws/quran-tajweed @ ${PIN} (CC BY 4.0 untuk data anotasi).`);
lines.push("Aturan needsReview dan disputed TIDAK ditampilkan. Semua hukum di bawah **belum diperiksa guru**.");
lines.push("");
lines.push("## Hukum yang ditampilkan");
lines.push("");
lines.push("| Hukum Kemenag | Warna | Segmen tampil | Contoh ayat |");
lines.push("|---|---|---:|---|");
const COLOR_NAMES = ["merah", "magenta", "cyan", "hijau", "biru", "abu-abu"];
LAWS.forEach((law, i) => {
  const ex = examples[i].map((x) => `${x.ayat} «${x.teks}»`).join("; ") || "—";
  lines.push(
    `| ${law.id} | ${COLOR_NAMES[law.color]} | ${stats.displayed[i]} | ${ex} |`,
  );
});
lines.push("");
lines.push(
  "Catatan: satu huruf bisa memuat lebih dari satu hukum (mis. idgham bighunnah + ghunnah); data menyimpan SEMUA hukum per segmen dan panel detail menampilkannya semua. Kolom 'Segmen tampil' dihitung saat hukum menjadi penentu warna segmen.",
);
lines.push("");
lines.push("## Hukum Kemenag yang TIDAK tercakup setelah needsReview/disputed dikeluarkan");
lines.push("");
lines.push("- Mad wajib muttasil (cyan): semua aturannya needsReview/disputed → tidak ditampilkan.");
lines.push("- Mad jaiz munfasil & mad shilah thawilah/kubra (hijau): needsReview → tidak ditampilkan.");
lines.push("- Mad lazim (termasuk farq pada lazim mukhaffaf) (magenta): needsReview → tidak ditampilkan.");
lines.push("- Qalqalah (biru): semua peringkat needsReview/disputed → tidak ditampilkan.");
lines.push("- Huruf tidak dilafalkan (abu-abu, opsional): needsReview → tidak ditampilkan.");
lines.push("- Ba sukun bertemu mim (magenta): hanya ada sebagai aturan disputed mutamathilain-idgham-kamil.36 → tidak ditampilkan.");
lines.push("");
const dumpMap = (title, map) => {
  lines.push(`## ${title}`);
  lines.push("");
  if (!map.size) lines.push("- (tidak ada)");
  for (const [k, n] of [...map.entries()].sort((a, b) => b[1] - a[1])) {
    lines.push(`- ${k} (${hukumLabel.get(k) ?? ""}): ${n} span tidak ditampilkan`);
  }
  lines.push("");
};
dumpMap("Dikecualikan karena needsReview", stats.excludedNeedsReview);
dumpMap("Dikecualikan karena disputed", stats.excludedDisputed);
dumpMap("Gagal cek huruf independen", stats.failedIndependent);
dumpMap("Hukum sumber tanpa warna Kemenag (tetap hitam)", stats.unmapped);
lines.push("## Catatan");
lines.push("");
lines.push("- 20:1 (Ṭā Hā) tidak punya anotasi di sumber (6.235 dari 6.236 ayat) — bukan error, dicatat untuk diperiksa guru.");
lines.push("- Pedoman Kemenag Bab I.E tampak tertukar pada idgham bighunnah (merah) vs bilaghunnah (magenta); Bab II yang rinci menetapkan merah untuk idgham tanpa ghunnah dan magenta untuk yang berghunnah — pemetaan mengikuti Bab II.");
lines.push("- Pengecualian Bab II (ba bertemu mim = magenta) tidak tercakup karena aturannya disputed.");
lines.push("- Idgham مْ+ب dipetakan sebagai ikhfa syafawi (hijau); مْ+م sebagai idgham mimi (magenta); نْ/تنوين ke م atau ن sebagai idgham bighunnah (magenta), ke ل/ر sebagai idgham bilaghunnah (merah); مْ+م dan نْ+ن pada mutamatsilain sebagai idgham mimi/bighunnah (magenta). Perlu konfirmasi guru.");
lines.push("- Warna iqlab: cyan (berbeda dari biru untuk qalqalah, yang saat ini belum aktif). Aturan `mutajanisain-ikhfa-shafawi` (مْ + ب) ditampilkan hijau sebagai ikhfa syafawi.");
lines.push("- Cek huruf independen hanya membuktikan posisi huruf cocok dengan bunyi hukumnya, bukan akurasi bacaan. Semua hukum berstatus: belum diperiksa guru.");
writeFileSync(join(root, "docs/tajwid-coverage.md"), lines.join("\n") + "\n");

console.log(
  `Selesai: ${Object.keys(output).length} ayat berp segmen; tampil per hukum: ` +
    LAWS.map((l, i) => `${l.id}=${stats.displayed[i]}`).join(", "),
);
