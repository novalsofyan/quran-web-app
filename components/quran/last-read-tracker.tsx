"use client";

import { useEffect } from "react";
import { saveLastRead } from "@/lib/quran/last-read";

interface LastReadTrackerProps {
  nomorSurat: number;
  namaLatin: string;
}

/**
 * Client-only tracker di halaman detail surat:
 * 1. Scroll ke paling atas setiap surat baru dibuka. Bila datang dari link
 *    resume (`#ayat-N`), scroll eksplisit ke ayat tersebut — anchor bawaan
 *    browser/Next tidak diandalkan karena kalah dari scroll restoration.
 *    Posisi diterapkan ulang beberapa kali (rAF, timer pendek, fonts ready)
 *    untuk mengalahkan efek streaming/layout-shift setelah navigasi.
 * 2. Menyimpan ayat yang sedang terlihat ke localStorage sebagai last read.
 */
export default function LastReadTracker({
  nomorSurat,
  namaLatin,
}: LastReadTrackerProps) {
  useEffect(() => {
    let cancelled = false;
    let observer: IntersectionObserver | null = null;

    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }

    const ayatDariHash = (): number | null => {
      const match = window.location.hash.match(/^#ayat-(\d+)$/);
      return match ? Number.parseInt(match[1], 10) : null;
    };

    saveLastRead({
      nomorSurat,
      namaLatin,
      nomorAyat: ayatDariHash() ?? 1,
    });

    const scrollKePosisi = () => {
      const nomorAyat = ayatDariHash();
      if (nomorAyat !== null) {
        document
          .getElementById(`ayat-${nomorAyat}`)
          ?.scrollIntoView({ behavior: "instant", block: "start" });
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      }
    };

    const amatiAyat = () => {
      if (observer) return;
      const ayatElements =
        document.querySelectorAll<HTMLElement>("[data-ayat]");
      if (ayatElements.length === 0) return;

      // Ayat yang melewati pita tengah viewport dianggap sedang dibaca.
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const nomorAyat = Number.parseInt(
              (entry.target as HTMLElement).dataset.ayat ?? "",
              10,
            );
            if (!Number.isNaN(nomorAyat)) {
              saveLastRead({ nomorSurat, namaLatin, nomorAyat });
            }
          }
        },
        { rootMargin: "-40% 0px -55% 0px", threshold: 0 },
      );
      ayatElements.forEach((el) => observer?.observe(el));
    };

    const apply = () => {
      if (cancelled) return;
      scrollKePosisi();
      amatiAyat();
    };

    apply();
    const raf = window.requestAnimationFrame(apply);
    const timers = [80, 200, 400].map((ms) =>
      window.setTimeout(apply, ms),
    );
    document.fonts?.ready
      .then(() => apply())
      .catch(() => undefined);

    const handleHashChange = () => {
      const nomorAyat = ayatDariHash();
      if (nomorAyat !== null) {
        saveLastRead({ nomorSurat, namaLatin, nomorAyat });
      }
      apply();
    };
    window.addEventListener("hashchange", handleHashChange);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      timers.forEach((timer) => window.clearTimeout(timer));
      window.removeEventListener("hashchange", handleHashChange);
      observer?.disconnect();
    };
  }, [nomorSurat, namaLatin]);

  return null;
}
