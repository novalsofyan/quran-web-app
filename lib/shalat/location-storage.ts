// Lokasi pilihan pengguna (kota manual atau hasil GPS) disimpan lokal di
// perangkat (localStorage). Lokasi IP dan default TIDAK pernah disimpan.

export interface SavedLocation {
  lat: number;
  lng: number;
  city: string;
  country: string;
  countryCode?: string;
  locality?: string;
  subdivision?: string;
  source: "manual" | "gps";
}

export const LOCATION_STORAGE_KEY = "quran-web:location";

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export function readSavedLocation(): SavedLocation | null {
  try {
    const raw = window.localStorage.getItem(LOCATION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedLocation>;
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
      countryCode:
        typeof parsed.countryCode === "string" ? parsed.countryCode : undefined,
      locality:
        typeof parsed.locality === "string" ? parsed.locality : undefined,
      subdivision:
        typeof parsed.subdivision === "string"
          ? parsed.subdivision
          : undefined,
      source: parsed.source === "gps" ? "gps" : "manual",
    };
  } catch {
    return null;
  }
}

export function writeSavedLocation(location: SavedLocation): void {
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
