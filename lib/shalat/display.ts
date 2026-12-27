// Format tampilan nama lokasi & label sumber.

import type { ShalatLocation } from "./types";
import { localeToIntl } from "./time";

export function hasPlaceName(location: ShalatLocation): boolean {
  return location.city.trim().length > 0;
}

function localizeCountry(country: string, locale: string): string {
  const trimmed = country.trim();
  if (/^[A-Za-z]{2}$/.test(trimmed)) {
    try {
      const display = new Intl.DisplayNames([localeToIntl(locale)], {
        type: "region",
      });
      return display.of(trimmed.toUpperCase()) ?? trimmed;
    } catch {
      return trimmed;
    }
  }
  return trimmed;
}

/** Gabungkan bagian nama lokasi, lewati yang kosong atau dobel. */
export function joinPlaceParts(parts: string[]): string {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of parts) {
    const part = raw.trim();
    if (!part) continue;
    const key = part.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(part);
  }
  return result.join(", ");
}

export function formatPlace(
  location: ShalatLocation,
  locale: string,
  gpsFallbackLabel: string,
): string {
  if (location.source === "gps") {
    const parts = joinPlaceParts([
      location.locality ?? "",
      location.city,
      location.subdivision ?? "",
      location.country,
    ]);
    if (parts) return parts;
    return `${gpsFallbackLabel} (${location.lat.toFixed(5)}, ${location.lng.toFixed(5)})`;
  }

  const city = location.city.trim();
  if (!city) {
    return `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`;
  }
  const country = localizeCountry(location.country, locale);
  return country ? `${city}, ${country}` : city;
}
