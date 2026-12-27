// Reverse geocode koordinat GPS memakai BigDataCloud, langsung dari
// browser. Hanya dipanggil untuk koordinat GPS yang baru didapat.
// Jangan log koordinat atau IP.

export interface ReverseGeocodedPlace {
  locality: string;
  city: string;
  subdivision: string;
  country: string;
  countryCode: string;
}

const REVERSE_GEOCODE_URL =
  "https://api.bigdatacloud.net/data/reverse-geocode-client";
const TIMEOUT_MS = 8_000;

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function localityLanguage(locale: string): string {
  if (locale === "id") return "id";
  if (locale === "ja") return "ja";
  return "en";
}

export async function reverseGeocodeGps(
  lat: number,
  lng: number,
  locale: string,
): Promise<ReverseGeocodedPlace | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
  const url =
    `${REVERSE_GEOCODE_URL}?latitude=${encodeURIComponent(String(lat))}` +
    `&longitude=${encodeURIComponent(String(lng))}` +
    `&localityLanguage=${encodeURIComponent(localityLanguage(locale))}`;

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Record<string, unknown>;
    return {
      locality: text(data.locality),
      city: text(data.city),
      subdivision: text(data.principalSubdivision),
      country: text(data.countryName),
      countryCode: text(data.countryCode).toUpperCase(),
    };
  } catch {
    // Gagal/timeout: pemanggil menampilkan "Lokasiku" + koordinat.
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}
