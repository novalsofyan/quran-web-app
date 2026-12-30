"use client";

import { useEffect } from "react";
import {
  offlineManifestUrl,
  saveLastManifest,
  type OfflineManifest,
} from "@/lib/offline/packs";

/**
 * Memeriksa manifest paket (network-first) saat app dibuka, saat app
 * kembali terlihat (visibilitychange), dan saat kembali online. Hasilnya
 * disimpan agar panel paket offline, banner versi baru, dan titik merah
 * Pengaturan selalu memakai manifest terbaru.
 */
export default function OfflineManifestCheck() {
  useEffect(() => {
    let cancelled = false;

    const check = () => {
      if (typeof navigator !== "undefined" && !navigator.onLine) return;
      void (async () => {
        try {
          const res = await fetch(offlineManifestUrl(), {
            cache: "no-store",
          });
          if (!res.ok || cancelled) return;
          const manifest = (await res.json()) as OfflineManifest;
          if (!cancelled) saveLastManifest(manifest);
        } catch {
          // Offline/gagal: manifest terakhir di localStorage tetap dipakai.
        }
      })();
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") check();
    };

    check();
    window.addEventListener("online", check);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      cancelled = true;
      window.removeEventListener("online", check);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return null;
}
