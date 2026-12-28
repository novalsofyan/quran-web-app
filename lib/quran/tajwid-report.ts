// Tautan mailto "Laporkan warna salah" tajwid ALPHA — dikirim ke email
// pengembang (pola form saran di About), BUKAN ke QuranEnc. Isi otomatis:
// surah, ayat, hukum. Aman di-import Client Component.

export const TAJWID_REPORT_EMAIL = "novalsofyan.business@gmail.com";

export interface TajwidReportInput {
  nomorSurat: number;
  namaLatin: string;
  nomorAyat: number;
  lawNames: string[];
}

export function buildTajwidReportMailto({
  nomorSurat,
  namaLatin,
  nomorAyat,
  lawNames,
}: TajwidReportInput): string {
  const subject = `Tajwid ALPHA: QS ${namaLatin} (${nomorSurat}):${nomorAyat}`;
  const body = [
    `Surah: ${namaLatin} (${nomorSurat})`,
    `Ayat: ${nomorAyat}`,
    `Hukum: ${lawNames.join(", ")}`,
    "",
    "Keterangan:",
  ].join("\n");
  return `mailto:${TAJWID_REPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
