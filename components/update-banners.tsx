"use client";

import { useState } from "react";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/client";
import {
  useAppUpdateAvailable,
  useOutdatedOfflinePacks,
} from "@/lib/offline/client";
import AppLink from "@/components/ui/app-link";

/**
 * Minta service worker terbaru aktif (skipWaiting + tunggu activated),
 * baru reload — agar setelah reload pengguna benar-benar mendapat versi
 * aplikasi baru, bukan cache lama.
 */
async function reloadToNewVersion(): Promise<void> {
  try {
    if ("serviceWorker" in navigator) {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration) {
        await registration.update();
        const worker = registration.waiting ?? registration.installing;
        if (worker) {
          if (worker.state === "installed") {
            worker.postMessage({ type: "SKIP_WAITING" });
          }
          await new Promise<void>((resolve) => {
            if (worker.state === "activated") {
              resolve();
              return;
            }
            const timeout = window.setTimeout(resolve, 4000);
            const onChange = () => {
              if (worker.state === "activated") {
                window.clearTimeout(timeout);
                worker.removeEventListener("statechange", onChange);
                resolve();
              }
            };
            worker.addEventListener("statechange", onChange);
          });
        }
      }
    }
  } catch {
    // Tetap reload meski service worker tidak tersedia.
  }
  window.location.reload();
}

function AppUpdateBanner() {
  const strings = dictionaries[useLocale()];
  const [reloading, setReloading] = useState(false);

  return (
    <div
      role="status"
      className="pointer-events-auto flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-green-700/30 bg-green-50 px-4 py-3 text-sm text-green-950 shadow-lg dark:border-green-400/30 dark:bg-green-950/60 dark:text-green-50"
    >
      <p className="font-semibold">{strings.appUpdateTitle}</p>
      <button
        type="button"
        disabled={reloading}
        onClick={() => {
          setReloading(true);
          void reloadToNewVersion();
        }}
        className="rounded-full bg-green-700 px-4 py-2 text-sm font-semibold text-white transition-all duration-300 hover:bg-green-800 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none active:scale-[0.97] disabled:cursor-wait disabled:opacity-60"
      >
        {strings.appUpdateReload}
      </button>
    </div>
  );
}

function DataUpdateBanner() {
  const strings = dictionaries[useLocale()];
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div
      role="status"
      className="pointer-events-auto flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-700/30 bg-amber-50 px-4 py-3 text-sm text-amber-950 shadow-lg dark:border-amber-400/30 dark:bg-amber-950/40 dark:text-amber-100"
    >
      <p className="font-semibold">{strings.dataUpdateTitle}</p>
      <span className="flex items-center gap-2">
        <AppLink
          href="/settings#offline-packs"
          className="rounded-full bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition-all duration-300 hover:bg-amber-700 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
        >
          {strings.dataUpdateView}
        </AppLink>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="rounded-full px-4 py-2 text-sm font-semibold text-amber-900 ring-1 ring-amber-700/30 transition-all duration-300 hover:bg-amber-100 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none dark:text-amber-100 dark:ring-amber-400/30 dark:hover:bg-amber-900/40"
        >
          {strings.dataUpdateClose}
        </button>
      </span>
    </div>
  );
}

/**
 * Banner notifikasi global mengambang di bawah header (tidak menutupi
 * navigasi). Bila versi aplikasi baru dan paket usang muncul bersamaan,
 * banner versi aplikasi ditampilkan lebih dulu.
 */
export default function UpdateBanners() {
  const appUpdate = useAppUpdateAvailable();
  const outdatedPacks = useOutdatedOfflinePacks();
  if (!appUpdate && !outdatedPacks) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-16 z-30 flex flex-col items-center gap-3 px-4 pt-3 sm:px-6"
    >
      <div className="flex w-full max-w-6xl flex-col gap-3">
        {appUpdate && <AppUpdateBanner />}
        {outdatedPacks && <DataUpdateBanner />}
      </div>
    </div>
  );
}
