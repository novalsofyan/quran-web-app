import uthmaniText from "./uthmani-text.json";

// Hasil konversi `Quran_text.csv` dari paket Hafs_20 QuranEnc
// (layanan QuranEnc di portal https://dev.islamiccontent.org/):
// Record nomor sura -> teks Uthmani per ayat (index = nomor ayat - 1).
// File JSON ini khusus server; jangan import dari Client Component.
const TEXT_BY_SURA = uthmaniText as Record<string, string[]>;

export function getJumlahAyat(nomorSurat: number): number {
  return TEXT_BY_SURA[String(nomorSurat)]?.length ?? 0;
}

export function getUthmaniText(
  nomorSurat: number,
  nomorAyat: number,
): string | undefined {
  return TEXT_BY_SURA[String(nomorSurat)]?.[nomorAyat - 1];
}
