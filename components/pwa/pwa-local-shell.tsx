"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useLocale } from "@/lib/i18n/client";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { readSettings, subscribeSettings } from "@/lib/settings";
import {
  parseQuranTextId,
  type QuranTextId,
} from "@/lib/quran/text-choice";
import {
  parseReadingMode,
  type ReadingMode,
} from "@/lib/quran/reading-mode";
import { resolveTranslationKey } from "@/lib/quran/translation";
import {
  isChangelogTag,
  type ChangelogTag,
} from "@/lib/changelog";
import {
  getCachedOfflineMeta,
  loadOfflineMeta,
} from "@/lib/offline/local-cache";
import { usePwaLocalMode } from "@/components/pwa/pwa-local-context";
import Reader from "@/components/quran/reader";
import SurahListClient from "@/components/quran/surah-list-client";
import BookmarksCard from "@/components/quran/bookmarks-card";
import ChangelogContent from "@/components/changelog/changelog-content";
import AboutContent from "@/components/about/about-content";
import LegalPage from "@/components/legal-page";
import OfflineContent from "@/components/offline-content";
import ShalatClient from "@/components/shalat/shalat-client";
import SettingsPanel from "@/components/settings/settings-panel";
import Hero from "@/components/homepage/hero";
import VerseOfTheDayClient from "@/components/homepage/verse-of-the-day-client";
import type { OfflineMetaPayload } from "@/lib/offline/packs";

function getTextIdSnapshot(): QuranTextId {
  return parseQuranTextId(readSettings().quranTextId);
}

function getTextIdServerSnapshot(): QuranTextId {
  return parseQuranTextId(undefined);
}

function getTranslationKeySnapshot(): string {
  return readSettings().translationKey ?? "";
}

function getTranslationKeyServerSnapshot(): string {
  return "";
}

type LocalRoute =
  | { kind: "home" }
  | { kind: "list" }
  | { kind: "surah"; nomor: number }
  | { kind: "juz"; nomor: number }
  | { kind: "bookmarks" }
  | { kind: "changelog" }
  | { kind: "about" }
  | { kind: "settings" }
  | { kind: "shalat" }
  | { kind: "privacy" }
  | { kind: "terms" }
  | { kind: "offline" };

function parseLocalRoute(pathname: string | null): LocalRoute | null {
  if (!pathname) return null;
  if (pathname === "/") return { kind: "home" };
  if (pathname === "/quran-apps") return { kind: "list" };
  const surah = pathname.match(/^\/quran-apps\/(\d+)$/);
  if (surah) {
    const nomor = Number.parseInt(surah[1], 10);
    return nomor >= 1 && nomor <= 114 ? { kind: "surah", nomor } : null;
  }
  const juz = pathname.match(/^\/quran-apps\/juz\/(\d+)$/);
  if (juz) {
    const nomor = Number.parseInt(juz[1], 10);
    return nomor >= 1 && nomor <= 30 ? { kind: "juz", nomor } : null;
  }
  if (pathname === "/bookmarks") return { kind: "bookmarks" };
  if (pathname === "/changelog") return { kind: "changelog" };
  if (pathname === "/about") return { kind: "about" };
  if (pathname === "/settings") return { kind: "settings" };
  if (pathname === "/shalat") return { kind: "shalat" };
  if (pathname === "/privacy") return { kind: "privacy" };
  if (pathname === "/terms") return { kind: "terms" };
  if (pathname === "/offline") return { kind: "offline" };
  return null;
}

function LocalViewSkeleton({ label }: { label: string }) {
  return (
    <main
      className="mx-auto w-full max-w-4xl grow px-4 pt-10 pb-16 sm:px-6"
      aria-busy="true"
    >
      <div className="animate-pulse">
        <div className="h-4 w-40 rounded-full bg-green-200 dark:bg-neutral-800" />
        <div className="mt-4 h-44 rounded-[2rem] bg-green-200 dark:bg-neutral-800" />
        <div className="mt-6 space-y-4">
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="rounded-3xl border border-green-900/10 bg-white p-6 dark:border-white/10 dark:bg-neutral-900"
            >
              <div className="h-6 w-3/4 rounded-full bg-green-100 dark:bg-neutral-800" />
              <div className="mt-4 h-4 w-full rounded-full bg-green-100 dark:bg-neutral-800" />
              <div className="mt-2 h-4 w-2/3 rounded-full bg-green-100 dark:bg-neutral-800" />
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only">{label}</span>
    </main>
  );
}

function useOfflineMeta(enabled: boolean): {
  meta: OfflineMetaPayload | null;
  error: boolean;
} {
  const [state, setState] = useState<{
    meta: OfflineMetaPayload | null;
    error: boolean;
  }>(() => {
    if (!enabled) return { meta: null, error: false };
    const cached = getCachedOfflineMeta();
    return cached
      ? { meta: cached, error: false }
      : { meta: null, error: false };
  });

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    loadOfflineMeta().then(
      (meta) => {
        if (!cancelled) setState({ meta, error: false });
      },
      () => {
        if (!cancelled) setState({ meta: null, error: true });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return state;
}

/**
 * Router client-side untuk mode baca lokal PWA: saat paket teks +
 * terjemahan aktif sudah diunduh, semua halaman aplikasi dirender dari
 * data lokal dan tautan internal pindah tanpa reload/request server.
 * Di browser biasa atau sebelum paket diunduh, `children` (SSR) tetap
 * ditampilkan apa adanya.
 */
export default function PwaLocalShell({
  children,
  fonts,
}: {
  children: ReactNode;
  fonts: Record<QuranTextId, string>;
}) {
  const localMode = usePwaLocalMode();
  const pathname = usePathname();
  const locale = useLocale();
  const strings = dictionaries[locale];
  const route = parseLocalRoute(pathname);
  const { meta, error } = useOfflineMeta(localMode && route !== null);

  const textId = useSyncExternalStore(
    subscribeSettings,
    getTextIdSnapshot,
    getTextIdServerSnapshot,
  );
  const settingTranslationKey = useSyncExternalStore(
    subscribeSettings,
    getTranslationKeySnapshot,
    getTranslationKeyServerSnapshot,
  );

  if (!localMode || !route) return <>{children}</>;
  if (error) return <>{children}</>;
  if (!meta) return <LocalViewSkeleton label={strings.loadingSurah} />;

  const activeTranslationKey = resolveTranslationKey(
    meta.translations,
    locale,
    settingTranslationKey || undefined,
  );

  switch (route.kind) {
    case "home":
      return (
        <main className="grow">
          <Hero
            initialLocale={locale}
            verseOfTheDay={
              <VerseOfTheDayClient
                initial={null}
                initialLocale={locale}
                fontClassNames={fonts}
              />
            }
          />
        </main>
      );
    case "list": {
      const params =
        typeof window === "undefined"
          ? new URLSearchParams()
          : new URLSearchParams(window.location.search);
      const explicitTab = params.get("tab");
      const initialTab: ReadingMode =
        explicitTab === "surah" || explicitTab === "juz"
          ? explicitTab
          : parseReadingMode(readSettings().readingMode);
      const initialQuery = (params.get("q") ?? "").trim().slice(0, 100);
      const requestedPage = Number.parseInt(params.get("page") ?? "1", 10);
      const initialPage = Number.isNaN(requestedPage) ? 1 : requestedPage;
      return (
        <main className="mx-auto w-full max-w-6xl grow px-4 pt-10 pb-16 sm:px-6">
          <SurahListClient
            initialMeta={meta.surah}
            initialLocale={locale}
            initialTab={initialTab}
            initialTabFromUrl={explicitTab === "surah" || explicitTab === "juz"}
            initialQuery={initialQuery}
            initialPage={initialPage}
            initialTextId={textId}
            arabicNameFontClass={fonts.uthmani}
          />
        </main>
      );
    }
    case "surah":
      return (
        <main className="mx-auto w-full max-w-4xl grow px-4 pt-8 pb-16 sm:px-6">
          <Reader
            mode="surah"
            nomorSurat={route.nomor}
            ranges={[]}
            meta={meta.surah}
            translations={meta.translations}
            initialLocale={locale}
            fonts={fonts}
            serverAyat={null}
          />
        </main>
      );
    case "juz":
      return (
        <main className="mx-auto w-full max-w-4xl grow px-4 pt-8 pb-16 sm:px-6">
          <Reader
            mode="juz"
            juz={route.nomor}
            ranges={[]}
            meta={meta.surah}
            translations={meta.translations}
            initialLocale={locale}
            fonts={fonts}
            serverAyat={null}
          />
        </main>
      );
    case "bookmarks":
      return (
        <main className="mx-auto w-full max-w-3xl grow px-4 pt-10 pb-16 sm:px-6">
          <BookmarksCard asPage />
        </main>
      );
    case "changelog": {
      const params =
        typeof window === "undefined"
          ? new URLSearchParams()
          : new URLSearchParams(window.location.search);
      const rawTag = params.get("tag") ?? undefined;
      const tag: ChangelogTag | undefined = isChangelogTag(rawTag)
        ? rawTag
        : undefined;
      const requestedPage = Number.parseInt(params.get("page") ?? "1", 10);
      return (
        <main className="mx-auto w-full max-w-4xl grow px-4 pt-10 pb-16 sm:px-6">
          <ChangelogContent
            initialLocale={locale}
            initialTag={tag}
            initialPage={Number.isNaN(requestedPage) ? 1 : requestedPage}
          />
        </main>
      );
    }
    case "about":
      return <AboutContent initialLocale={locale} />;
    case "settings":
      return (
        <main className="mx-auto w-full max-w-3xl grow px-4 pt-10 pb-16 sm:px-6">
          <header className="animate-fade-up max-w-2xl">
            <p className="text-xs font-semibold tracking-widest text-green-700 uppercase dark:text-green-400">
              {strings.settingsEyebrow}
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-green-950 sm:text-4xl dark:text-white">
              {strings.settingsPageTitle}
            </h1>
          </header>
          <div className="mt-8">
            <SettingsPanel
              translations={meta.translations}
              initialTranslationKey={activeTranslationKey}
            />
          </div>
        </main>
      );
    case "shalat":
      return (
        <main className="mx-auto w-full max-w-4xl grow px-4 pt-10 pb-16 sm:px-6">
          <ShalatClient ipLocation={null} />
        </main>
      );
    case "privacy":
      return <LegalPage kind="privacy" initialLocale={locale} />;
    case "terms":
      return <LegalPage kind="terms" initialLocale={locale} />;
    case "offline":
      return <OfflineContent initialLocale={locale} />;
  }
}
