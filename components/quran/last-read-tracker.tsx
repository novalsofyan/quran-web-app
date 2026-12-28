"use client";

import { useEffect } from "react";

interface LastReadTrackerProps {
  nomorSurat: number;
  namaLatin: string;
}

/**
 * Client-only scroll helper di halaman detail surat:
 * 1. Scroll ke paling atas setiap surat baru dibuka. Bila datang dari link
 *    resume (`#ayat-N`), scroll eksplisit ke ayat tersebut — anchor bawaan
 *    browser/Next tidak diandalkan karena kalah dari scroll restoration.
 *    Posisi diterapkan ulang beberapa kali (rAF, timer pendek, fonts ready)
 *    untuk mengalahkan efek streaming/layout-shift setelah navigasi.
 * 2. TIDAK menyimpan last read otomatis. Last read hanya disimpan saat
 *    pengguna menekan tombol "Simpan terakhir baca" di bawah ayat.
 */
export default function LastReadTracker({
  nomorSurat,
  namaLatin,
}: LastReadTrackerProps) {
  useEffect(() => {
    let cancelled = false;

    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }

    const idDariHash = (): string | null => {
      // Halaman surah: #ayat-N. Halaman juz: #ayat-{surat}-{ayat}.
      const match = window.location.hash.match(/^#(ayat-\d+(?:-\d+)?)$/);
      return match ? match[1] : null;
    };

    const scrollKePosisi = () => {
      const targetId = idDariHash();
      if (targetId !== null) {
        document
          .getElementById(targetId)
          ?.scrollIntoView({ behavior: "instant", block: "start" });
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      }
    };

    const apply = () => {
      if (cancelled) return;
      scrollKePosisi();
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
      apply();
    };
    window.addEventListener("hashchange", handleHashChange);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      timers.forEach((timer) => window.clearTimeout(timer));
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, [nomorSurat, namaLatin]);

  return null;
}
