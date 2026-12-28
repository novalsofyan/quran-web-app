"use client";

import { useEffect } from "react";
import Link from "next/link";
import { readSettings, writeSettings } from "@/lib/settings";
import {
  isReadingMode,
  READING_MODE_COOKIE,
  type ReadingMode,
} from "@/lib/quran/reading-mode";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/client";

interface ReadingTabsProps {
  activeTab: ReadingMode;
  /** Tab dari URL (?tab=), null bila tidak disebut. Bila ada, dijadikan preferensi. */
  explicitTab: ReadingMode | null;
}

/** Simpan pilihan tab (cookie untuk SSR + settings untuk backup .ldquran). */
export function saveReadingMode(mode: ReadingMode): void {
  document.cookie = `${READING_MODE_COOKIE}=${mode}; path=/; max-age=31536000; samesite=lax`;
  if (readSettings().readingMode !== mode) {
    writeSettings({ readingMode: mode });
  }
}

/**
 * Tab "Surah" dan "Juz" di /quran-apps. Pilihan terakhir disimpan sebagai
 * preferensi agar kunjungan berikutnya (link "Baca Qur'an" tanpa ?tab=)
 * membuka tab yang sama. Default (belum pernah memilih) tetap Surah.
 */
export default function ReadingTabs({
  activeTab,
  explicitTab,
}: ReadingTabsProps) {
  const locale = useLocale();
  const strings = dictionaries[locale];

  useEffect(() => {
    if (explicitTab && isReadingMode(explicitTab)) {
      saveReadingMode(explicitTab);
    }
  }, [explicitTab]);

  const tabClass = (active: boolean) =>
    `rounded-full px-5 py-2 text-sm font-semibold transition-all duration-300 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none ${
      active
        ? "bg-green-700 text-white shadow-sm"
        : "text-green-900 hover:bg-green-50 dark:text-green-200 dark:hover:bg-neutral-800"
    }`;

  return (
    <nav
      aria-label={strings.listTitle}
      className="animate-fade-up mt-8 inline-flex rounded-full border border-green-900/15 bg-white p-1 shadow-sm dark:border-white/15 dark:bg-neutral-900"
      style={{ animationDelay: "60ms" }}
    >
      <Link
        href="/quran-apps?tab=surah"
        aria-current={activeTab === "surah" ? "page" : undefined}
        onClick={() => saveReadingMode("surah")}
        className={tabClass(activeTab === "surah")}
      >
        {strings.tabSurah}
      </Link>
      <Link
        href="/quran-apps?tab=juz"
        aria-current={activeTab === "juz" ? "page" : undefined}
        onClick={() => saveReadingMode("juz")}
        className={tabClass(activeTab === "juz")}
      >
        {strings.tabJuz}
      </Link>
    </nav>
  );
}
