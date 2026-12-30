"use client";

import { useEffect } from "react";
import {
  offlineManifestUrl,
  saveLastManifest,
  type OfflineManifest,
} from "@/lib/offline/packs";

/**
 * Memeriksa manifest paket (network-first) saat app dibuka dan saat
 * kembali online, lalu menyimpannya agar panel paket offline bisa
 * menandai paket usang berbasis hash tanpa menunggu halaman /settings.
 */
export default function OfflineManifestCheck() {
  useEffect(() => {
    const check = () => {
      if (typeof navigator !== "undefined" && !navigator.onLine) return;
      void (async () => {
        try {
          const res = await fetch(offlineManifestUrl(), {
            cache: "no-store",
          });
          if (!res.ok) return;
          const manifest = (await res.json()) as OfflineManifest;
          saveLastManifest(manifest);
        } catch {
          // Offline/gagal: manifest terakhir di localStorage tetap dipakai.
        }
      })();
    };

    check();
    window.addEventListener("online", check);
    return () => window.removeEventListener("online", check);
  }, []);

  return null;
}
