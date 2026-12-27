// Lokasi pilihan manual pengguna disimpan lokal di perangkat (localStorage).
// Lokasi default/GPS/IP TIDAK pernah disimpan di sini.

export interface SavedManualLocation {
  lat: number;
  lng: number;
  city: string;
  country: string;
}

export const LOCATION_STORAGE_KEY = "quran-web:location";

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export function readSavedLocation(): SavedManualLocation | null {
  try {
    const raw = window.localStorage.getItem(LOCATION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedManualLocation>;
    if (
      !isFiniteNumber(parsed.lat) ||
      !isFiniteNumber(parsed.lng) ||
      parsed.lat < -90 ||
      parsed.lat > 90 ||
      parsed.lng < -180 ||
      parsed.lng > 180
    ) {
      return null;
    }
    return {
      lat: parsed.lat,
      lng: parsed.lng,
      city: typeof parsed.city === "string" ? parsed.city : "",
      country: typeof parsed.country === "string" ? parsed.country : "",
    };
  } catch {
    return null;
  }
}

export function writeSavedLocation(location: SavedManualLocation): void {
  try {
    window.localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(location));
  } catch {
    // localStorage penuh/tidak tersedia: abaikan.
  }
}

export function clearSavedLocation(): void {
  try {
    window.localStorage.removeItem(LOCATION_STORAGE_KEY);
  } catch {
    // abaikan
  }
}
