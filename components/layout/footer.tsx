"use client";

import Link from "next/link";
import FooterYear from "./footer-year";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/client";
import { useOnline } from "@/lib/offline/client";

// Client Component agar teks footer ikut bahasa aktif dari pengaturan
// lokal — termasuk saat offline setelah ganti bahasa (tanpa server).
export default function Footer() {
  const strings = dictionaries[useLocale()];
  const offline = !useOnline();

  return (
    <footer className="bg-green-950 text-green-100">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 text-center sm:px-6 md:flex-row md:items-center md:justify-between md:text-left">
        <div>
          <p className="text-sm font-bold text-white">Qur&apos;an Web</p>
          <p className="mt-1 text-xs text-green-300">{strings.footerTagline}</p>
        </div>
        <nav
          aria-label="Legal"
          className="flex items-center justify-center gap-4 text-xs font-medium text-green-200 md:justify-end"
        >
          {offline ? (
            <a
              href="/privacy"
              className="transition-colors duration-300 hover:text-white focus-visible:ring-2 focus-visible:ring-green-300 focus-visible:outline-none"
            >
              {strings.footerPrivacy}
            </a>
          ) : (
            <Link
              href="/privacy"
              className="transition-colors duration-300 hover:text-white focus-visible:ring-2 focus-visible:ring-green-300 focus-visible:outline-none"
            >
              {strings.footerPrivacy}
            </Link>
          )}
          {offline ? (
            <a
              href="/terms"
              className="transition-colors duration-300 hover:text-white focus-visible:ring-2 focus-visible:ring-green-300 focus-visible:outline-none"
            >
              {strings.footerTerms}
            </a>
          ) : (
            <Link
              href="/terms"
              className="transition-colors duration-300 hover:text-white focus-visible:ring-2 focus-visible:ring-green-300 focus-visible:outline-none"
            >
              {strings.footerTerms}
            </Link>
          )}
        </nav>
      </div>
      <div className="border-t border-white/10">
        {/* pb-24 di mobile memberi ruang untuk tombol Menu/Tutup melayang
            (kanan bawah) agar tidak menutupi teks footer. */}
        <p className="mx-auto w-full max-w-6xl px-4 pt-4 pb-24 text-center text-xs text-green-300 sm:px-6 md:pb-4 md:text-left">
          &copy; <FooterYear /> Lucid Dreamworks Dev ☕.
        </p>
      </div>
    </footer>
  );
}
