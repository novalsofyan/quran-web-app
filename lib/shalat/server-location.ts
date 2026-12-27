// Perkiraan lokasi dari header geolokasi hosting (Vercel / Cloudflare),
// TANPA layanan pihak ketiga dan TANPA mencatat IP atau koordinat.
// Server Component saja.

import { headers } from "next/headers";
import type { ShalatLocation } from "./types";

function decodeHeader(value: string | null): string {
  if (!value) return "";
  try {
    return decodeURIComponent(value).trim();
  } catch {
    return value.trim();
  }
}

function parseCoordinate(value: string | null, min: number, max: number) {
  if (!value) return null;
  const parsed = Number.parseFloat(value);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) return null;
  return parsed;
}

/**
 * Baca koordinat & nama wilayah perkiraan dari header hosting.
 * Mengembalikan `null` bila header tidak tersedia (mis. localhost).
 */
export async function getIpLocation(): Promise<ShalatLocation | null> {
  const headerStore = await headers();

  const lat = parseCoordinate(
    headerStore.get("x-vercel-ip-latitude") ?? headerStore.get("cf-iplatitude"),
    -90,
    90,
  );
  const lng = parseCoordinate(
    headerStore.get("x-vercel-ip-longitude") ?? headerStore.get("cf-iplongitude"),
    -180,
    180,
  );
  if (lat === null || lng === null) return null;

  const city = decodeHeader(
    headerStore.get("x-vercel-ip-city") ?? headerStore.get("cf-ipcity"),
  );
  const country = decodeHeader(
    headerStore.get("x-vercel-ip-country") ?? headerStore.get("cf-ipcountry"),
  );
  const countryCode = /^[A-Za-z]{2}$/.test(country)
    ? country.toUpperCase()
    : "";

  return { lat, lng, city, country, countryCode, source: "ip" };
}
