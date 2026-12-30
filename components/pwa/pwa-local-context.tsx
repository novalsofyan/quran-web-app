"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { readSettings, subscribeSettings } from "@/lib/settings";
import { parseQuranTextId, type QuranTextId } from "@/lib/quran/text-choice";
import { resolveTranslationKey } from "@/lib/quran/translation";
import { useLocale } from "@/lib/i18n/client";
import {
  useIsStandalonePwa,
  useOfflinePacksState,
} from "@/lib/offline/client";
import { hasActiveOfflinePair } from "@/lib/offline/packs";

interface PwaLocalContextValue {
  /** Mode PWA terpasang dengan paket teks + terjemahan aktif tersedia:
   *  halaman dibaca dari data lokal dan navigasi berjalan client-side. */
  localMode: boolean;
  /** Navigasi client-side tanpa request server (pushState); mengembalikan
   *  `false` bila href bukan URL internal. */
  navigate: (href: string) => boolean;
}

const PwaLocalContext = createContext<PwaLocalContextValue>({
  localMode: false,
  navigate: () => false,
});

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

/**
 * Menyediakan status mode baca lokal PWA dan navigasi client-side.
 * `localMode` hanya `true` bila aplikasi dibuka sebagai PWA terpasang DAN
 * paket teks + terjemahan aktif sudah diunduh; selain itu halaman tetap
 * memakai SSR biasa.
 */
export function PwaLocalProvider({ children }: { children: ReactNode }) {
  const standalone = useIsStandalonePwa();
  const packsState = useOfflinePacksState();
  const locale = useLocale();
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
  const activeTranslationKey = resolveTranslationKey(
    undefined,
    locale,
    settingTranslationKey || undefined,
  );
  const localMode =
    standalone &&
    hasActiveOfflinePair(packsState, textId, activeTranslationKey);

  // Bila mode lokal berakhir di tengah sesi (paket aktif dihapus / bahasa
  // diganti ke paket yang belum diunduh), muat ulang agar halaman SSR
  // sesuai URL saat ini — bukan sisa tampilan lokal yang sudah usang.
  const wasLocalMode = useRef(false);
  useEffect(() => {
    if (localMode) {
      wasLocalMode.current = true;
      return;
    }
    if (wasLocalMode.current) {
      wasLocalMode.current = false;
      window.location.reload();
    }
  }, [localMode]);

  const navigate = useCallback((href: string) => {
    if (typeof window === "undefined") return false;
    let url: URL;
    try {
      url = new URL(href, window.location.href);
    } catch {
      return false;
    }
    if (url.origin !== window.location.origin) return false;
    const next = `${url.pathname}${url.search}${url.hash}`;
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (next !== current) {
      // Next.js mengintegrasikan pushState dengan usePathname/useSearchParams
      // (docs: linking-and-navigating — Native History API).
      window.history.pushState(null, "", next);
    }
    if (url.hash) {
      const hash = decodeURIComponent(url.hash.slice(1));
      window.setTimeout(() => {
        document
          .getElementById(hash)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 0);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    return true;
  }, []);

  const value = useMemo(
    () => ({ localMode, navigate }),
    [localMode, navigate],
  );

  return (
    <PwaLocalContext.Provider value={value}>
      {children}
    </PwaLocalContext.Provider>
  );
}

export function usePwaLocalContext(): PwaLocalContextValue {
  return useContext(PwaLocalContext);
}

export function usePwaLocalMode(): boolean {
  return useContext(PwaLocalContext).localMode;
}
