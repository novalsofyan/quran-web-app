// Registry teks mushaf per jenis (SERVER-ONLY: mengimpor JSON teks besar;
// jangan import dari Client Component — pola sama dengan uthmani.ts).
// Teks diambil utuh dari sumber resmi masing-masing oleh skrip:
// - uthmani: Quran_text.csv KFGQPC Hafs v20 (uthmani-text.json, lama)
// - msi:     scripts/fetch-msi.mjs (API Qur'an Kemenag/LPMQ)
// - indopak: scripts/fetch-indopak.mjs (API Quran Foundation/QUL)
// Tidak ada konversi antarjenis teks di sini.
import uthmaniText from "./uthmani-text.json";
import msiText from "./texts/msi.json";
import indopakText from "./texts/indopak.json";
import type { QuranTextId } from "./text-choice";

const TEXT_BY_ID: Record<QuranTextId, Record<string, string[]>> = {
  uthmani: uthmaniText as Record<string, string[]>,
  msi: msiText as Record<string, string[]>,
  indopak: indopakText as Record<string, string[]>,
};

export { juzKindForText } from "./text-choice";

export function getJumlahAyatForText(
  textId: QuranTextId,
  nomorSurat: number,
): number {
  return TEXT_BY_ID[textId][String(nomorSurat)]?.length ?? 0;
}

export function getAyatText(
  textId: QuranTextId,
  nomorSurat: number,
  nomorAyat: number,
): string | undefined {
  return TEXT_BY_ID[textId][String(nomorSurat)]?.[nomorAyat - 1];
}

/** Seluruh teks satu jenis mushaf (untuk paket offline JSON). */
export function getAllAyatText(
  textId: QuranTextId,
): Record<string, string[]> {
  return TEXT_BY_ID[textId];
}

export function getTotalAyatForText(textId: QuranTextId): number {
  return Object.values(TEXT_BY_ID[textId]).reduce(
    (sum, ayat) => sum + ayat.length,
    0,
  );
}
