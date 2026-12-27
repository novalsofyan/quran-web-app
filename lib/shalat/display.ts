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

export function formatPlace(location: ShalatLocation, locale: string): string {
  const city = location.city.trim();
  if (!city) {
    return `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`;
  }
  const country = localizeCountry(location.country, locale);
  return country ? `${city}, ${country}` : city;
}
