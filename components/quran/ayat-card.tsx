"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  LAST_READ_EVENT,
  readLastRead,
} from "@/lib/quran/last-read";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/client";

interface AyatCardProps {
  nomorSurat: number;
  nomorAyat: number;
  /**
   * Id elemen ayat. Default `ayat-{nomorAyat}` (halaman surah, kompatibel
   * link bookmark lama). Halaman juz wajib memberi `ayat-{surat}-{ayat}`
   * agar id tidak bentrok antar-surah.
   */
  id?: string;
  children: ReactNode;
}

/**
 * Kartu satu ayat. Ayat yang tersimpan sebagai "terakhir dibaca" diberi
 * sorotan dan lencana permanen (dibaca dari localStorage, ikut berubah
 * saat pengguna menandai ayat lain atau menghapusnya).
 */
export default function AyatCard({
  nomorSurat,
  nomorAyat,
  id,
  children,
}: AyatCardProps) {
  const locale = useLocale();
  const strings = dictionaries[locale];
  const [isLastRead, setIsLastRead] = useState(false);

  useEffect(() => {
    const sync = () => {
      const lastRead = readLastRead();
      setIsLastRead(
        lastRead?.nomorSurat === nomorSurat &&
          lastRead?.nomorAyat === nomorAyat,
      );
    };
    sync();
    window.addEventListener(LAST_READ_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(LAST_READ_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [nomorSurat, nomorAyat]);

  return (
    <li
      id={id ?? `ayat-${nomorAyat}`}
      data-ayat={nomorAyat}
      data-last-read={isLastRead ? "true" : undefined}
      tabIndex={-1}
      className={`scroll-mt-28 rounded-3xl border p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md ${
        isLastRead
          ? "border-green-600 bg-green-50/80 ring-2 ring-green-600/25 dark:border-green-500 dark:bg-green-950/60 dark:ring-green-500/25"
          : "border-green-900/10 bg-white hover:border-green-600/40 dark:border-white/10 dark:bg-neutral-900 dark:hover:border-green-500/50"
      }`}
    >
      {isLastRead && (
        <p className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-green-700 px-3 py-1 text-xs font-semibold text-white shadow-sm">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3.5 w-3.5"
            aria-hidden="true"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
          {strings.lastReadBadge}
        </p>
      )}
      {children}
    </li>
  );
}
