// Tema mengikuti perangkat secara default; pengguna bisa memilih terang
// atau gelap lewat switcher. Disimpan di pengaturan lokal dan diterapkan
// sebagai kelas `.dark` pada <html> (lihat app/layout.tsx).

"use client";

import { useSyncExternalStore } from "react";
import { readSettings, subscribeSettings, writeSettings } from "./settings";

export type Theme = "light" | "dark";
export type ThemePreference = "system" | Theme;

const THEME_QUERY = "(prefers-color-scheme: dark)";

function systemTheme(): Theme {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light";
  }
  return window.matchMedia(THEME_QUERY).matches ? "dark" : "light";
}

export function getThemePreference(): ThemePreference {
  const stored = readSettings().theme;
  if (stored === "dark" || stored === "light" || stored === "system") {
    return stored;
  }
  return "system";
}

export function getThemeSnapshot(): Theme {
  const preference = getThemePreference();
  return preference === "system" ? systemTheme() : preference;
}

export function applyThemeToDocument(theme: Theme): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
}

export function setTheme(theme: Theme): void {
  writeSettings({ theme });
  applyThemeToDocument(theme);
}

/** Subscribe untuk perubahan pengaturan tema atau tema perangkat. */
export function subscribeTheme(onChange: () => void): () => void {
  const unsubscribeSettings = subscribeSettings(onChange);
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return unsubscribeSettings;
  }
  const media = window.matchMedia(THEME_QUERY);
  media.addEventListener("change", onChange);
  return () => {
    unsubscribeSettings();
    media.removeEventListener("change", onChange);
  };
}

function getServerTheme(): Theme {
  return "light";
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerTheme);
}
