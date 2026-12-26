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

/** Total ayat seluruh Qur'an menurut CSV (6.236). */
export function getTotalAyat(): number {
  return Object.values(TEXT_BY_SURA).reduce((sum, ayat) => sum + ayat.length, 0);
}

/** Petakan indeks global (0-based, urut sura lalu ayat) ke posisi sura/ayat. */
export function getPositionByGlobalIndex(
  index: number,
): { nomorSurat: number; nomorAyat: number } | null {
  let remaining = index;
  if (remaining < 0) return null;
  for (let nomorSurat = 1; nomorSurat <= 114; nomorSurat++) {
    const count = getJumlahAyat(nomorSurat);
    if (remaining < count) {
      return { nomorSurat, nomorAyat: remaining + 1 };
    }
    remaining -= count;
  }
  return null;
}
