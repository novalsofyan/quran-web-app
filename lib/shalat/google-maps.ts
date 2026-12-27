// Pemuatan Google Maps Platform (Places Autocomplete + peta) hanya saat
// dibutuhkan, dan Google Geocoding untuk nama kota. API key dari env
// NEXT_PUBLIC_GOOGLE_MAPS_API_KEY (batasi per domain & API di Google Cloud,
// pasang kuota). Tanpa key, fitur peta tidak dimuat dan UI tetap berfungsi.

let loaderPromise: Promise<typeof google> | null = null;

export function getGoogleMapsApiKey(): string {
  return (process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "").trim();
}

export function hasGoogleMapsKey(): boolean {
  return getGoogleMapsApiKey().length > 0;
}

interface GoogleMapsWindow extends Window {
  google?: typeof google;
  __shalatGoogleMapsInit?: () => void;
}

export function loadGoogleMaps(language: string): Promise<typeof google> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google Maps hanya tersedia di browser."));
  }
  const mapsWindow = window as GoogleMapsWindow;
  if (mapsWindow.google?.maps?.places) {
    return Promise.resolve(mapsWindow.google);
  }
  const key = getGoogleMapsApiKey();
  if (!key) {
    return Promise.reject(new Error("Google Maps API key belum diatur."));
  }
  if (!loaderPromise) {
    loaderPromise = new Promise((resolve, reject) => {
      const callbackName = "__shalatGoogleMapsInit";
      mapsWindow[callbackName] = () => {
        if (mapsWindow.google?.maps) resolve(mapsWindow.google);
        else reject(new Error("Google Maps gagal dimuat."));
      };
      const script = document.createElement("script");
      script.src =
        `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}` +
        `&libraries=places&loading=async&language=${encodeURIComponent(language)}` +
        `&callback=${callbackName}`;
      script.async = true;
      script.defer = true;
      script.onerror = () => {
        loaderPromise = null;
        reject(new Error("Google Maps gagal dimuat."));
      };
      document.head.appendChild(script);
    });
  }
  return loaderPromise;
}

export interface PlaceName {
  city: string;
  country: string;
}

/** Ambil nama kota & negara dari komponen alamat Google. */
export function extractPlaceName(
  components: google.maps.GeocoderAddressComponent[] | undefined,
): PlaceName {
  if (!components) return { city: "", country: "" };
  const find = (types: string[]) =>
    components.find((component) =>
      types.some((type) => component.types.includes(type)),
    )?.long_name ?? "";
  const city =
    find(["locality", "postal_town"]) ||
    find(["administrative_area_level_2"]) ||
    find(["administrative_area_level_1"]);
  const country = find(["country"]);
  return { city, country };
}

/** Nama kota & negara dari koordinat (Google Geocoding API). */
export async function reverseGeocode(
  lat: number,
  lng: number,
  language: string,
): Promise<PlaceName | null> {
  const key = getGoogleMapsApiKey();
  if (!key) return null;
  try {
    const url =
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}` +
      `&key=${encodeURIComponent(key)}&language=${encodeURIComponent(language)}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      status?: string;
      results?: Array<{
        address_components?: google.maps.GeocoderAddressComponent[];
      }>;
    };
    if (data.status !== "OK" || !data.results?.[0]) return null;
    return extractPlaceName(data.results[0].address_components);
  } catch {
    return null;
  }
}
