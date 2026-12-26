"use client";

import { useSyncExternalStore } from "react";
import { readSettings, subscribeSettings } from "@/lib/settings";
import { DEFAULT_LOCALE, isLocale, type Locale } from "./dictionaries";

function getLocaleSnapshot(): Locale {
  const locale = readSettings().locale;
  return isLocale(locale) ? locale : DEFAULT_LOCALE;
}

function getServerLocale(): Locale {
  return DEFAULT_LOCALE;
}

/**
 * Bahasa antarmuka untuk Client Component, dibaca dari pengaturan lokal.
 * Snapshot server selalu default (English) agar hidrasi cocok, lalu
 * nilainya diganti dari localStorage setelah mount.
 */
export function useLocale(): Locale {
  return useSyncExternalStore(
    subscribeSettings,
    getLocaleSnapshot,
    getServerLocale,
  );
}
