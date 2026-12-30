"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  TRANSLATION_COOKIE,
  TRANSLATION_LABELS_BY_LOCALE,
  type TranslationOption,
} from "@/lib/quran/translation";
import { writeSettings } from "@/lib/settings";
import { usePwaLocalMode } from "@/components/pwa/pwa-local-context";
import type { Locale } from "@/lib/i18n/dictionaries";

interface TranslationPickerProps {
  translations: TranslationOption[];
  initialKey: string;
  /** Bahasa antarmuka aktif: hanya terjemahan se-bahasa yang ditampilkan. */
  locale: Locale;
  heading: string;
  /** Dipanggil setelah pilihan disimpan (mis. untuk menutup popup). */
  onSelect?: () => void;
  /** Kunci yang tidak boleh dipilih (mis. belum terunduh saat offline). */
  unavailableKeys?: ReadonlySet<string>;
  /** Catatan untuk opsi yang tidak tersedia (muncul bila ada yang terkunci). */
  unavailableNote?: string;
}

/** Simpan pilihan terjemahan: cookie untuk server + settings lokal. */
function tulisCookieTerjemahan(key: string): void {
  document.cookie = `${TRANSLATION_COOKIE}=${encodeURIComponent(key)}; path=/; max-age=31536000; samesite=lax`;
  writeSettings({ translationKey: key });
}

/**
 * Pilihan terjemahan makna berupa pill, hanya untuk bahasa antarmuka
 * yang sedang aktif (mis. UI Inggris → hanya terjemahan Inggris).
 */
export default function TranslationPicker({
  translations,
  initialKey,
  locale,
  heading,
  onSelect,
  unavailableKeys,
  unavailableNote,
}: TranslationPickerProps) {
  const router = useRouter();
  const localMode = usePwaLocalMode();
  const [selectedKey, setSelectedKey] = useState(initialKey);

  // Sinkronkan pilihan dari server (mis. setelah ganti bahasa/refresh)
  // dengan pola adjust-state-saat-render yang direkomendasikan React.
  const [prevInitialKey, setPrevInitialKey] = useState(initialKey);
  if (prevInitialKey !== initialKey) {
    setPrevInitialKey(initialKey);
    setSelectedKey(initialKey);
  }

  const visibleTranslations = useMemo(
    () =>
      translations.filter(
        (translation) => translation.languageIsoCode === locale,
      ),
    [translations, locale],
  );

  const handleSelect = (key: string) => {
    setSelectedKey(key);
    tulisCookieTerjemahan(key);
    onSelect?.();
    if (!localMode) router.refresh();
  };

  return (
    <div>
      <p className="text-sm font-semibold text-green-950 dark:text-white">
        {heading}
      </p>
      <p className="mt-3 text-sm font-medium text-green-800 dark:text-green-300">
        {
          {
            en: "English",
            id: "Indonesia",
            ja: "日本語",
          }[locale]
        }
      </p>
      <div
        role="radiogroup"
        aria-label={heading}
        className="mt-2 flex flex-wrap gap-2"
      >
        {visibleTranslations.map((translation) => {
          const active = translation.key === selectedKey;
          const unavailable =
            unavailableKeys?.has(translation.key) ?? false;
          const label =
            TRANSLATION_LABELS_BY_LOCALE[locale][translation.key] ??
            translation.title;
          return (
            <button
              key={translation.key}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={unavailable}
              title={unavailable ? unavailableNote : undefined}
              onClick={() => handleSelect(translation.key)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none active:scale-[0.97] ${
                active
                  ? "bg-green-700 text-white shadow-md hover:bg-green-800"
                  : "bg-white text-neutral-700 ring-1 ring-green-900/15 hover:-translate-y-0.5 hover:border-green-600/50 hover:bg-green-50 hover:text-green-800 hover:shadow-sm dark:bg-neutral-800 dark:text-neutral-200 dark:ring-white/15 dark:hover:bg-neutral-700"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
      {unavailableNote &&
        visibleTranslations.some((translation) =>
          unavailableKeys?.has(translation.key),
        ) && (
          <p className="mt-3 text-sm leading-relaxed text-amber-800 dark:text-amber-200">
            {unavailableNote}
          </p>
        )}
    </div>
  );
}
