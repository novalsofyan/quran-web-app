// Pencarian kota memakai Open-Meteo Geocoding API (tanpa API key).
// Dipicu tombol Cari / Enter di dialog "Ganti lokasi". Maksimal 5 hasil.

export interface CitySearchResult {
  id: number;
  name: string;
  admin1: string;
  country: string;
  countryCode: string;
  lat: number;
  lng: number;
}

const SEARCH_URL = "https://geocoding-api.open-meteo.com/v1/search";

interface OpenMeteoResult {
  id?: number;
  name?: string;
  admin1?: string;
  country?: string;
  country_code?: string;
  latitude?: number;
  longitude?: number;
}

interface OpenMeteoResponse {
  results?: OpenMeteoResult[];
}

function searchLanguage(locale: string): string {
  if (locale === "id") return "id";
  if (locale === "ja") return "ja";
  return "en";
}

export async function searchCities(
  query: string,
  locale: string,
  signal?: AbortSignal,
): Promise<CitySearchResult[]> {
  const url = new URL(SEARCH_URL);
  url.searchParams.set("name", query);
  url.searchParams.set("count", "5");
  url.searchParams.set("language", searchLanguage(locale));
  url.searchParams.set("format", "json");

  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Geocoding HTTP ${res.status}`);
  const data = (await res.json()) as OpenMeteoResponse;
  const results = Array.isArray(data.results) ? data.results : [];

  return results
    .filter(
      (item): item is Required<Pick<OpenMeteoResult, "name" | "latitude" | "longitude">> &
        OpenMeteoResult =>
        typeof item.name === "string" &&
        typeof item.latitude === "number" &&
        typeof item.longitude === "number",
    )
    .slice(0, 5)
    .map((item, index) => ({
      id: typeof item.id === "number" ? item.id : index,
      name: item.name,
      admin1: typeof item.admin1 === "string" ? item.admin1 : "",
      country: typeof item.country === "string" ? item.country : "",
      countryCode:
        typeof item.country_code === "string"
          ? item.country_code.toUpperCase()
          : "",
      lat: item.latitude,
      lng: item.longitude,
    }));
}
