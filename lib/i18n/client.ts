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

/**
 * Bahasa untuk komponen client yang di-render server dengan locale cookie
 * (`initialLocale`): render pertama memakai nilai server agar tidak ada
 * kedipan/kesalahan hidrasi, setelah mount mengikuti pengaturan lokal —
 * termasuk saat offline, ketika server tidak bisa lagi mengirim ulang.
 */
function subscribeNever(): () => void {
  return () => {};
}

function getMountedSnapshot(): boolean {
  return true;
}

function getServerMountedSnapshot(): boolean {
  return false;
}

/** `false` saat render server/hidrasi pertama, `true` setelah mount. */
export function useMounted(): boolean {
  return useSyncExternalStore(
    subscribeNever,
    getMountedSnapshot,
    getServerMountedSnapshot,
  );
}

export function useClientLocale(initialLocale?: Locale): Locale {
  const live = useLocale();
  const hydrated = useMounted();

  if (!hydrated && initialLocale) return initialLocale;
  return live;
}
