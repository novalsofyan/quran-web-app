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

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const strings = dictionaries[useLocale()];
  const navLinks = [
    { label: strings.navHome, href: "/" },
    { label: strings.navRead, href: "/quran-apps?page=1" },
    { label: strings.navAbout, href: "/about" },
  ];

  // Tutup menu mobile saat viewport melebar ke ukuran desktop.
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setIsMenuOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const linkClassName = (href: string) =>
    `rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ${
      isActive(pathname, href)
        ? "bg-white text-green-900 shadow-sm"
        : "text-green-50 hover:bg-white/10 hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-50 bg-green-900 shadow-md">
      <nav
        aria-label="Navigasi utama"
        className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6"
      >
        <Link href="/" className="group flex items-center gap-3" aria-label="Qur'an Web — Home">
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

        <button
          type="button"
          onClick={() => setIsMenuOpen((open) => !open)}
          aria-expanded={isMenuOpen}
          aria-controls="primary-menu"
          aria-label={isMenuOpen ? "Tutup menu" : "Buka menu"}
          className="relative flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-300 hover:bg-white/10 md:hidden"
        >
          <span className="sr-only">Menu</span>
          <span
            aria-hidden="true"
            className={`absolute h-0.5 w-6 rounded-full bg-white transition-all duration-300 ${
              isMenuOpen ? "rotate-45" : "-translate-y-[7px]"
            }`}
          />
          <span
            aria-hidden="true"
            className={`absolute h-0.5 w-6 rounded-full bg-white transition-all duration-300 ${
              isMenuOpen ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100"
            }`}
          />
          <span
            aria-hidden="true"
            className={`absolute h-0.5 w-6 rounded-full bg-white transition-all duration-300 ${
              isMenuOpen ? "-rotate-45" : "translate-y-[7px]"
            }`}
          />
        </button>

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

      {/* Panel menu mobile: animasi grid-rows agar halus tanpa library. */}
      <div
        id="primary-menu"
        className={`grid transition-all duration-300 ease-out md:hidden ${
          isMenuOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <ul className="overflow-hidden">
          <div className="space-y-1 px-4 pb-4">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={isActive(pathname, link.href) ? "page" : undefined}
                  onClick={() => setIsMenuOpen(false)}
                  className={`block rounded-xl px-4 py-3 text-sm font-medium transition-colors duration-300 ${
                    isActive(pathname, link.href)
                      ? "bg-white text-green-900"
                      : "text-green-50 hover:bg-white/10"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </div>
        </ul>
      </div>
    </header>
  );
}
