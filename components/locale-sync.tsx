"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { dictionaries, type Locale } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/client";
import { LEGAL } from "@/lib/legal";
import {
  offlineMetaUrl,
  type OfflineMetaPayload,
} from "@/lib/offline/packs";

let metaPromise: Promise<OfflineMetaPayload | null> | null = null;

function loadMeta(): Promise<OfflineMetaPayload | null> {
  if (!metaPromise) {
    metaPromise = fetch(offlineMetaUrl())
      .then((res) => (res.ok ? (res.json() as Promise<OfflineMetaPayload>) : null))
      .catch(() => null);
  }
  return metaPromise;
}

function staticTitle(pathname: string, locale: Locale): string | null {
  const strings = dictionaries[locale];
  if (pathname === "/") return "Qur'an Web";
  if (pathname === "/quran-apps") return strings.listTitle;
  if (pathname === "/settings") return strings.settingsPageTitle;
  if (pathname === "/about") return strings.aboutTitle;
  if (pathname === "/bookmarks") return strings.bookmarksTitle;
  if (pathname === "/changelog") return strings.changelogTitle;
  if (pathname === "/shalat") return strings.shalatPageTitle;
  if (pathname === "/privacy") return LEGAL[locale].privacy.title;
  if (pathname === "/terms") return LEGAL[locale].terms.title;
  if (pathname === "/offline") return strings.offlineTitle;
  const juzMatch = pathname.match(/^\/quran-apps\/juz\/(\d+)$/);
  if (juzMatch) return strings.juzTitle(Number.parseInt(juzMatch[1], 10));
  return null;
}

/**
 * Menyinkronkan `lang` <html>, judul tab browser, dan meta description
 * dengan bahasa aktif (cookie/localStorage) — juga saat offline dan
 * setelah ganti bahasa tanpa server. Metadata server per halaman
 * (generateMetadata) menutup kasus pertama; komponen ini menjaga
 * navigasi client & mode offline tetap benar.
 */
export default function LocaleSync() {
  const pathname = usePathname();
  const locale = useLocale();

  useEffect(() => {
    const strings = dictionaries[locale];
    document.documentElement.lang = locale;

    let cancelled = false;
    const applySurahTitle = async () => {
      if (!pathname) return;
      const surahMatch = pathname.match(/^\/quran-apps\/(\d+)$/);
      if (!surahMatch) return;
      const nomor = Number.parseInt(surahMatch[1], 10);
      const meta = await loadMeta();
      if (cancelled || !meta) return;
      const surah = meta.surah.find((item) => item.nomor === nomor);
      if (surah) {
        document.title = `${surah.namaLatin} | Qur'an Web`;
        setMetaDescription(
          strings.metadataSurahDescription(
            surah.namaLatin,
            surah.jumlahAyatByText.uthmani,
          ),
        );
      }
    };

    const title = pathname ? staticTitle(pathname, locale) : null;
    if (title && title !== "Qur'an Web") {
      document.title = `${title} | Qur'an Web`;
    } else if (title === "Qur'an Web") {
      document.title = title;
    }
    void applySurahTitle();

    if (pathname === "/quran-apps/juz" || pathname?.startsWith("/quran-apps/juz/")) {
      setMetaDescription(strings.juzListSubtitle);
    } else if (!pathname?.match(/^\/quran-apps\/\d+$/)) {
      setMetaDescription(strings.metadataDescription);
    }

    return () => {
      cancelled = true;
    };
  }, [pathname, locale]);

  return null;
}

function setMetaDescription(content: string): void {
  let meta = document.querySelector<HTMLMetaElement>(
    'meta[name="description"]',
  );
  if (!meta) {
    meta = document.createElement("meta");
    meta.setAttribute("name", "description");
    document.head.appendChild(meta);
  }
  meta.setAttribute("content", content);
}
