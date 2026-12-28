// Pemetaan hukum Kemenag aktif -> kelompok warna (aman di-import client).
// Data hukum berasal dari lib/quran/tajweed-laws.json hasil
// scripts/build-tajwid.mjs (pin quran-ws/quran-tajweed). Kelompok warna
// mengikuti Pedoman Tajwid Sistem Warna LPMQ Kemenag 2011 Bab II.
// Isi (nama, pengertian, cara baca, contoh) ada di satu file:
// lib/quran/tajwid-content.ts.
import lawsJson from "./tajweed-laws.json";

export type TajwidColorIndex = 0 | 1 | 2 | 3 | 4 | 5;

export interface TajwidLaw {
  id: string;
  color: TajwidColorIndex;
}

export const TAJWID_LAWS: TajwidLaw[] = lawsJson as TajwidLaw[];

/** Kelas Tailwind per kelompok warna Kemenag (kontras terang & gelap). */
export const TAJWID_COLOR_CLASSES: Record<TajwidColorIndex, string> = {
  0: "text-red-700 dark:text-red-400",
  1: "text-fuchsia-700 dark:text-fuchsia-400",
  2: "text-cyan-600 dark:text-cyan-300",
  3: "text-green-700 dark:text-green-400",
  4: "text-blue-700 dark:text-blue-300",
  5: "text-neutral-500 dark:text-neutral-400",
};

/** Latar swatch legenda per kelompok warna (sejalan dengan kelas teks). */
export const TAJWID_SWATCH_CLASSES: Record<TajwidColorIndex, string> = {
  0: "bg-red-700 dark:bg-red-400",
  1: "bg-fuchsia-700 dark:bg-fuchsia-400",
  2: "bg-cyan-600 dark:bg-cyan-300",
  3: "bg-green-700 dark:bg-green-400",
  4: "bg-blue-700 dark:bg-blue-300",
  5: "bg-neutral-500 dark:bg-neutral-400",
};

export function tajwidLawIndex(lawId: string): number {
  return TAJWID_LAWS.findIndex((law) => law.id === lawId);
}
