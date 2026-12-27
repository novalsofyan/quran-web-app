// Tipe data lokasi & jadwal shalat. Aman di-import client maupun server.

export type LocationSource = "manual" | "gps" | "ip" | "default";

export interface ShalatLocation {
  lat: number;
  lng: number;
  /** Nama kota (kosong bila gagal didapat → koordinat ditampilkan). */
  city: string;
  /** Nama negara (boleh kosong). */
  country: string;
  source: LocationSource;
}

export type PrayerKey =
  | "fajr"
  | "sunrise"
  | "dhuhr"
  | "asr"
  | "maghrib"
  | "isha";

export const DEFAULT_LOCATION: ShalatLocation = {
  lat: -6.2088,
  lng: 106.8456,
  city: "Jakarta",
  country: "Indonesia",
  source: "default",
};
