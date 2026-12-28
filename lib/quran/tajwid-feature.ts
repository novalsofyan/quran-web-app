// Tajwid warna ALPHA — gerbang fitur.
// Satu konstanta ini mematikan SELURUH fitur dengan cepat bila perlu:
// set TAJWID_FEATURE_ENABLED = false, UI & pewarnaan mati total.

export const TAJWID_FEATURE_ENABLED = true;

export const TAJWID_COOKIE = "quran-tajwid";
export const TAJWID_COOKIE_ON = "1";

export interface TajwidActivationInput {
  /** Pengguna menyalakan toggle di /settings. */
  settingOn: boolean;
  /** Pengguna sudah menyetujui teks peringatan ALPHA di /settings. */
  warningAccepted: boolean;
  /** Jenis teks terpilih; tajwid hanya untuk Utsmani Madinah. */
  textId: string;
}

/**
 * Tajwid aktif hanya bila: kill-switch hidup, toggle pengguna menyala,
 * peringatan sudah disetujui, dan teks yang dipilih Utsmani Madinah.
 * (Di server, dua syarat tengah dibaca dari cookie `quran-tajwid=1` yang
 * hanya ditulis panel/blk backup bila keduanya terpenuhi.)
 */
export function isTajwidActive(
  input: TajwidActivationInput,
  featureEnabled: boolean = TAJWID_FEATURE_ENABLED,
): boolean {
  return (
    featureEnabled &&
    input.settingOn &&
    input.warningAccepted &&
    input.textId === "uthmani"
  );
}
