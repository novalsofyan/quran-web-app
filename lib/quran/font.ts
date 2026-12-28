import localFont from "next/font/local";
import type { QuranTextId } from "./text-choice";

/**
 * Font Qur'an per jenis teks — wajib dipasangkan dengan teks resmi jenis
 * yang sama (lihat quran-text.ts), tidak boleh tertukar:
 * - Uthmani Madinah: KFGQPC Uthmanic Hafs v20 (QuranEnc).
 * - MSI: LPMQ Isep Misbah (LPMQ Kemenag, quran.kemenag.go.id).
 * - IndoPak: Indopak Nastaleeq "AlQuran IndoPak by QuranWBW" (QUL Tarteel
 *   CDN `nastaleeq/Hanafi/normal-v4.2.2/with-waqf-lazmi`).
 * Self-host sebagai woff2; sumber & lisensi di app/fonts/FONTS-LICENSES.md.
 */
const uthmani = localFont({
  src: "../../app/fonts/Hafs_20.woff2",
  display: "swap",
});

const msi = localFont({
  src: "../../app/fonts/LPMQ_IsepMisbah.woff2",
  display: "swap",
});

const indopak = localFont({
  src: "../../app/fonts/IndopakNastaleeq.woff2",
  display: "swap",
});

/** Nama lama tetap diekspor: nama surah Arab (API) memakai font Uthmani. */
export const fontQuran = uthmani;

export const QURAN_TEXT_FONTS: Record<QuranTextId, typeof uthmani> = {
  uthmani,
  msi,
  indopak,
};
