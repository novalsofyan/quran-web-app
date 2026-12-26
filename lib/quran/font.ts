import localFont from "next/font/local";

/**
 * Font Qur'an Uthmani Hafs v20 (KFGQPC) dari paket Hafs_20 QuranEnc
 * (layanan QuranEnc di portal https://dev.islamiccontent.org/),
 * format WOFF2 untuk website. Harus dipasangkan dengan teks Uthmani
 * dari Quran_text.csv (lihat uthmani.ts) agar glyph tampil benar.
 */
export const fontQuran = localFont({
  src: "../../app/fonts/Hafs_20.woff2",
  display: "swap",
});
