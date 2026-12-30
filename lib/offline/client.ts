"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  OFFLINE_MANIFEST_EVENT,
  OFFLINE_MANIFEST_STORAGE_KEY,
  OFFLINE_PACKS_EVENT,
  emptyOfflinePacksState,
  hasOutdatedOfflinePacks,
  isAppUpdateAvailable,
  readOfflinePacksState,
  type OfflineManifest,
  type OfflinePacksState,
} from "./packs";

// --- Status online/offline ----------------------------------------------

function subscribeOnline(onChange: () => void): () => void {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

function getOnlineSnapshot(): boolean {
  return typeof navigator === "undefined" ? true : navigator.onLine;
}

function getOnlineServerSnapshot(): boolean {
  return true;
}

/** `false` saat perangkat offline (mode pesawat / putus jaringan). */
export function useOnline(): boolean {
  return useSyncExternalStore(
    subscribeOnline,
    getOnlineSnapshot,
    getOnlineServerSnapshot,
  );
}

// --- Keadaan paket offline terpasang -------------------------------------

function subscribePacks(onChange: () => void): () => void {
  window.addEventListener(OFFLINE_PACKS_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(OFFLINE_PACKS_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

let packsCache: OfflinePacksState | null = null;
let packsCacheRaw: string | null = null;

function getPacksSnapshot(): OfflinePacksState {
  const raw = (() => {
    try {
      return window.localStorage.getItem(
        "quran-web:offline-packs",
      );
    } catch {
      return null;
    }
  })();
  if (packsCache && packsCacheRaw === raw) return packsCache;
  packsCache = readOfflinePacksState();
  packsCacheRaw = raw;
  return packsCache;
}

const EMPTY_PACKS_STATE: OfflinePacksState = emptyOfflinePacksState();

function getPacksServerSnapshot(): OfflinePacksState {
  return EMPTY_PACKS_STATE;
}

/** Catatan paket offline dari localStorage (ikut berubah antar-tab). */
export function useOfflinePacksState(): OfflinePacksState {
  return useSyncExternalStore(
    subscribePacks,
    getPacksSnapshot,
    getPacksServerSnapshot,
  );
}

// --- Manifest paket terakhir --------------------------------------------

function subscribeManifest(onChange: () => void): () => void {
  window.addEventListener(OFFLINE_MANIFEST_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(OFFLINE_MANIFEST_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

let manifestCache: OfflineManifest | null = null;
let manifestCacheRaw: string | null = null;

function getManifestSnapshot(): OfflineManifest | null {
  const raw = (() => {
    try {
      return window.localStorage.getItem(OFFLINE_MANIFEST_STORAGE_KEY);
    } catch {
      return null;
    }
  })();
  if (manifestCacheRaw === raw) return manifestCache;
  manifestCacheRaw = raw;
  try {
    const parsed = raw ? (JSON.parse(raw) as OfflineManifest) : null;
    manifestCache =
      parsed && typeof parsed === "object" && Array.isArray(parsed.packs)
        ? parsed
        : null;
  } catch {
    manifestCache = null;
  }
  return manifestCache;
}

/** Manifest paket terakhir yang berhasil diambil (localStorage). */
export function useLastManifest(): OfflineManifest | null {
  return useSyncExternalStore(
    subscribeManifest,
    getManifestSnapshot,
    () => null,
  );
}

/** Ada versi aplikasi lebih baru di manifest dibanding versi yang berjalan. */
export function useAppUpdateAvailable(): boolean {
  const manifest = useLastManifest();
  return isAppUpdateAvailable(manifest);
}

/** Ada paket offline terpasang yang isinya sudah usang dibanding manifest. */
export function useOutdatedOfflinePacks(): boolean {
  const manifest = useLastManifest();
  const packsState = useOfflinePacksState();
  return hasOutdatedOfflinePacks(manifest, packsState);
}

// --- Mode PWA (installed app) --------------------------------------------

function detectStandalone(): boolean {
  try {
    if (
      window.matchMedia("(display-mode: standalone)").matches ||
      window.matchMedia("(display-mode: fullscreen)").matches ||
      window.matchMedia("(display-mode: minimal-ui)").matches
    ) {
      return true;
    }
    const nav = navigator as Navigator & { standalone?: boolean };
    return nav.standalone === true;
  } catch {
    return false;
  }
}

/**
 * Hanya `true` bila aplikasi dibuka sebagai PWA terpasang
 * (display-mode standalone / iOS `navigator.standalone`). Panel paket
 * offline hanya tampil dalam mode ini.
 */
export function useIsStandalonePwa(): boolean {
  const [standalone, setStandalone] = useState(false);

  useEffect(() => {
    const update = () => setStandalone(detectStandalone());
    update();
    const query = window.matchMedia("(display-mode: standalone)");
    if (typeof query.addEventListener === "function") {
      query.addEventListener("change", update);
    }
    window.addEventListener("appinstalled", update);
    return () => {
      if (typeof query.removeEventListener === "function") {
        query.removeEventListener("change", update);
      }
      window.removeEventListener("appinstalled", update);
    };
  }, []);

  return standalone;
}
