"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/client";

function isActive(pathname: string, href: string): boolean {
  const path = href.split("?")[0];
  return path === "/" ? pathname === "/" : pathname.startsWith(path);
}

type NavIconName = "home" | "book" | "bookmark" | "changelog" | "info" | "settings";

function NavIcon({ name }: { name: NavIconName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      {name === "home" && (
        <>
          <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <path d="M9 22V12h6v10" />
        </>
      )}
      {name === "book" && (
        <>
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        </>
      )}
      {name === "bookmark" && (
        <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
      )}
      {name === "changelog" && (
        <>
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
          <path d="M12 7v5l4 2" />
        </>
      )}
      {name === "info" && (
        <>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4" />
          <path d="M12 8h.01" />
        </>
      )}
      {name === "settings" && (
        <>
          <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
          <circle cx="12" cy="12" r="3" />
        </>
      )}
    </svg>
  );
}

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const strings = dictionaries[useLocale()];
  const navLinks: { label: string; href: string; icon: NavIconName }[] = [
    { label: strings.navHome, href: "/", icon: "home" },
    { label: strings.navRead, href: "/quran-apps?page=1", icon: "book" },
    { label: strings.navBookmarks, href: "/bookmarks", icon: "bookmark" },
    { label: strings.navChangelog, href: "/changelog", icon: "changelog" },
    { label: strings.navAbout, href: "/about", icon: "info" },
    { label: strings.navSettings, href: "/settings", icon: "settings" },
  ];

  // Menu mobile fullscreen: tutup dengan Escape, kunci scroll body saat terbuka.
  useEffect(() => {
    if (!isMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isMenuOpen]);

  // Tutup menu mobile saat viewport melebar ke ukuran desktop.
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setIsMenuOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const linkClassName = (href: string) =>
    `inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ${
      isActive(pathname, href)
        ? "bg-white text-green-900 shadow-sm"
        : "text-green-50 hover:bg-white/10 hover:text-white"
    }`;

  return (
    <>
      {/* Header fixed agar tidak ikut bergeser/ter-scroll di mobile; ruang
          atasnya disediakan oleh spacer `h-16` di app/layout.tsx.
          Saat menu mobile fullscreen terbuka, header disembunyikan di mobile
          agar menu benar-benar menutupi seluruh layar. */}
      <header
        className={`fixed inset-x-0 top-0 z-40 bg-green-900 shadow-md ${
          isMenuOpen ? "max-md:invisible" : ""
        }`}
      >
        <nav
          aria-label="Navigasi utama"
          className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6"
        >
          <Link
            href="/"
            className="group flex items-center gap-3"
            aria-label="Qur'an Web — Home"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-900 transition-transform duration-300 group-hover:scale-105">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
              </svg>
            </span>
            <span className="leading-tight">
              <span className="block text-base font-bold text-white">
                Qur&apos;an Web
              </span>
              <span className="block text-[11px] font-medium tracking-wide text-green-200">
                {strings.brandSubtitle}
              </span>
            </span>
          </Link>

          <ul className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={isActive(pathname, link.href) ? "page" : undefined}
                  className={linkClassName(link.href)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      {/* Menu mobile fullscreen (di atas header, di bawah tombol hamburger). */}
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label={strings.menuTitle}
        aria-hidden={!isMenuOpen}
        inert={!isMenuOpen}
        className={`fixed inset-0 z-[100] overflow-y-auto bg-green-950/95 text-white backdrop-blur-md transition-all duration-300 md:hidden ${
          isMenuOpen
            ? "visible opacity-100"
            : "pointer-events-none invisible opacity-0"
        }`}
      >
        {/*
          Menu fullscreen: tanpa baris brand/header duplikat. Kontainer
          `min-h-full` + `my-auto` pada <nav> membuat menu terpusat saat muat,
          tapi tetap bisa di-scroll dari atas (tidak terpotong) di layar pendek.
          `pb-28` menjaga item terakhir tidak tertutup tombol hamburger.
        */}
        <div className="mx-auto flex min-h-full w-full max-w-md flex-col px-5 pt-6 pb-28">
          <p className="text-xs font-semibold tracking-widest text-green-300 uppercase">
            {strings.menuTitle}
          </p>
          <nav
            aria-label={strings.menuTitle}
            className="my-auto flex flex-col gap-3 py-6"
          >
            {navLinks.map((link) => {
              const active = isActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-4 rounded-3xl px-5 py-3.5 text-base font-semibold transition-all duration-300 focus-visible:ring-2 focus-visible:ring-green-300 focus-visible:outline-none ${
                    active
                      ? "bg-white text-green-900 shadow-lg"
                      : "bg-white/5 text-green-50 hover:bg-white/10 active:scale-[0.98]"
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                      active
                        ? "bg-green-700 text-white"
                        : "bg-white/10 text-green-100"
                    }`}
                  >
                    <NavIcon name={link.icon} />
                  </span>
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Tombol hamburger melayang di kanan bawah; berubah jadi X saat menu
          terbuka dan selalu di atas menu fullscreen (z-[110]). Tidak menutupi
          item menu (menu punya pb-28) maupun teks footer (footer punya
          pb-24 di mobile). */}
      <button
        type="button"
        onClick={() => setIsMenuOpen((open) => !open)}
        aria-expanded={isMenuOpen}
        aria-controls="mobile-menu"
        aria-label={isMenuOpen ? strings.closeMenu : strings.openMenu}
        className={`fixed right-4 bottom-4 z-[110] flex h-14 w-14 items-center justify-center rounded-full text-white shadow-xl shadow-green-950/40 transition-all duration-300 hover:scale-105 active:scale-95 focus-visible:ring-2 focus-visible:ring-green-300 focus-visible:ring-offset-2 focus-visible:outline-none md:hidden ${
          isMenuOpen
            ? "bg-green-950 hover:bg-green-900"
            : "bg-green-700 hover:bg-green-800"
        }`}
      >
        <span aria-hidden="true" className="relative block h-5 w-6">
          <span
            className={`absolute left-0 h-0.5 w-6 rounded-full bg-white transition-all duration-300 ${
              isMenuOpen ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0"
            }`}
          />
          <span
            className={`absolute top-1/2 left-0 h-0.5 w-6 -translate-y-1/2 rounded-full bg-white transition-all duration-300 ${
              isMenuOpen ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100"
            }`}
          />
          <span
            className={`absolute left-0 h-0.5 w-6 rounded-full bg-white transition-all duration-300 ${
              isMenuOpen ? "top-1/2 -translate-y-1/2 -rotate-45" : "bottom-0"
            }`}
          />
        </span>
      </button>
    </>
  );
}
