"use client";

import { useEffect, useRef, useState } from "react";
import AppLink from "@/components/ui/app-link";
import { usePathname } from "next/navigation";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/client";
import { useOutdatedOfflinePacks } from "@/lib/offline/client";
import type { ReactNode, MouseEventHandler } from "react";
import ThemeToggle from "./theme-toggle";

function isActive(pathname: string, href: string): boolean {
  const path = href.split("?")[0];
  return path === "/" ? pathname === "/" : pathname.startsWith(path);
}

type NavIconName =
  | "home"
  | "book"
  | "shalat"
  | "bookmark"
  | "changelog"
  | "info"
  | "settings";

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
      {name === "shalat" && (
        <>
          <path d="M12 3a7 7 0 1 0 7 7 5.5 5.5 0 0 1-7-7z" />
          <path d="M5 21h14" />
          <path d="M8 21v-5a4 4 0 0 1 8 0v5" />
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


/**
 * Tautan menu: <Link> client (AppLink) di semua kondisi. Di mode baca lokal
 * PWA, AppLink memakai pushState client-side sehingga tetap tanpa reload
 * dan tanpa request server, termasuk saat offline.
 */
function NavLink({
  href,
  className,
  onClick,
  ariaCurrent,
  ariaLabel,
  children,
}: {
  href: string;
  className?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  ariaCurrent?: "page" | undefined;
  ariaLabel?: string;
  children: ReactNode;
}) {
  return (
    <AppLink
      href={href}
      className={className}
      onClick={onClick}
      aria-current={ariaCurrent}
      aria-label={ariaLabel}
    >
      {children}
    </AppLink>
  );
}

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const strings = dictionaries[useLocale()];
  const hasOutdatedPacks = useOutdatedOfflinePacks();

  const primaryLinks: { label: string; href: string; icon: NavIconName }[] = [
    { label: strings.navHome, href: "/", icon: "home" },
    { label: strings.navRead, href: "/quran-apps?page=1", icon: "book" },
    { label: strings.navShalat, href: "/shalat", icon: "shalat" },
    { label: strings.navBookmarks, href: "/bookmarks", icon: "bookmark" },
  ];
  const moreLinks: { label: string; href: string; icon: NavIconName }[] = [
    { label: strings.navChangelog, href: "/changelog", icon: "changelog" },
    { label: strings.navAbout, href: "/about", icon: "info" },
    { label: strings.navSettings, href: "/settings", icon: "settings" },
  ];
  const mobileLinks = [...primaryLinks, ...moreLinks];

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

  // Dropdown "Lainnya": tutup dengan Escape atau klik di luar.
  useEffect(() => {
    if (!isMoreOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMoreOpen(false);
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (!moreRef.current?.contains(event.target as Node)) {
        setIsMoreOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isMoreOpen]);

  // Tutup menu mobile saat viewport melebar ke ukuran desktop (lg = 1024px).
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setIsMenuOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const linkClassName = (href: string) =>
    `inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 motion-reduce:transition-none ${
      isActive(pathname, href)
        ? "bg-white text-green-900 shadow-sm"
        : "text-green-50 hover:bg-white/10 hover:text-white"
    }`;

  const moreActive = moreLinks.some((link) => isActive(pathname, link.href));

  return (
    <>
      {/* Header fixed agar tidak ikut bergeser/ter-scroll di mobile; ruang
          atasnya disediakan oleh spacer `h-16` di app/layout.tsx.
          Saat menu mobile fullscreen terbuka, header disembunyikan di mobile
          agar menu benar-benar menutupi seluruh layar. */}
      <header
        className={`fixed inset-x-0 top-0 z-40 bg-green-900 shadow-md ${
          isMenuOpen ? "max-lg:invisible" : ""
        }`}
      >
        <nav
          aria-label="Navigasi utama"
          className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6"
        >
          <NavLink
            href="/"
            className="group flex items-center gap-3"
            ariaLabel="Qur'an Web — Home"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-900 transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none">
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
          </NavLink>

          <div className="flex items-center gap-1">
            <ul className="hidden items-center gap-1 lg:flex">
              {primaryLinks.map((link) => (
                <li key={link.href}>
                  <NavLink
                    href={link.href}
                            ariaCurrent={isActive(pathname, link.href) ? "page" : undefined}
                    className={linkClassName(link.href)}
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
              <li>
                <div ref={moreRef} className="relative flex h-16 items-center">
                <button
                  type="button"
                  onClick={() => setIsMoreOpen((open) => !open)}
                  aria-expanded={isMoreOpen}
                  aria-controls="nav-more-menu"
                  aria-haspopup="true"
                  className={`inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 motion-reduce:transition-none ${
                    moreActive
                      ? "bg-white text-green-900 shadow-sm"
                      : "text-green-50 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {strings.navMore}
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`h-3.5 w-3.5 transition-transform duration-300 motion-reduce:transition-none ${
                      isMoreOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>
                <ul
                  id="nav-more-menu"
                  aria-hidden={!isMoreOpen}
                  inert={!isMoreOpen}
                  style={{
                    transform: isMoreOpen
                      ? "translate3d(0, 0, 0)"
                      : "translate3d(0, -8px, 0)",
                  }}
                  className={`absolute top-full right-0 w-52 space-y-1 rounded-b-2xl border-x border-b border-white/10 bg-green-900 p-2 shadow-[0_18px_30px_-18px_rgba(0,0,0,0.55)] transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[transform,opacity] motion-reduce:transition-none ${
                    isMoreOpen
                      ? "pointer-events-auto opacity-100"
                      : "pointer-events-none opacity-0"
                  }`}
                >
                  {moreLinks.map((link) => (
                    <li key={link.href}>
                      <NavLink
                        href={link.href}
                                    onClick={() => setIsMoreOpen(false)}
                        ariaCurrent={
                          isActive(pathname, link.href) ? "page" : undefined
                        }
                        className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-green-300 focus-visible:outline-none ${
                          isActive(pathname, link.href)
                            ? "bg-white text-green-900"
                            : "text-green-50 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <NavIcon name={link.icon} />
                        {link.label}
                        {link.href === "/settings" && hasOutdatedPacks && (
                          <span
                            title={strings.dataUpdateTitle}
                            className="ml-0.5 inline-block h-2 w-2 rounded-full bg-red-500"
                            aria-hidden="true"
                          />
                        )}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
              </li>
            </ul>
            <span
              aria-hidden="true"
              className="mx-2 hidden h-6 w-px shrink-0 bg-white/15 lg:block"
            />
            <ThemeToggle />
          </div>
        </nav>
      </header>

      {/* Menu mobile fullscreen (di atas header, di bawah tombol menu). */}
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label={strings.menuTitle}
        aria-hidden={!isMenuOpen}
        inert={!isMenuOpen}
        className={`fixed inset-0 z-[100] overflow-y-auto bg-green-950/95 text-white backdrop-blur-sm transition-[opacity,visibility] duration-300 ease-out motion-reduce:transition-none lg:hidden ${
          isMenuOpen
            ? "visible opacity-100"
            : "pointer-events-none invisible opacity-0"
        }`}
      >
        {/*
          Menu fullscreen: tanpa baris brand/header duplikat. Kontainer
          `min-h-full` + `my-auto` pada <nav> membuat menu terpusat saat muat,
          tapi tetap bisa di-scroll dari atas (tidak terpotong) di layar pendek.
          `pb-28` menjaga item terakhir tidak tertutup tombol Menu/Tutup.
        */}
        <div className="mx-auto flex min-h-full w-full max-w-md flex-col px-5 pt-6 pb-28">
          <p className="text-xs font-semibold tracking-widest text-green-300 uppercase">
            {strings.menuTitle}
          </p>
          <nav
            aria-label={strings.menuTitle}
            className="my-auto flex flex-col gap-3 py-6"
          >
            {mobileLinks.map((link) => {
              const active = isActive(pathname, link.href);
              return (
                <NavLink
                  key={link.href}
                  href={link.href}
                        onClick={() => setIsMenuOpen(false)}
                  ariaCurrent={active ? "page" : undefined}
                  className={`flex items-center gap-4 rounded-3xl px-5 py-3.5 text-base font-semibold transition-all duration-300 focus-visible:ring-2 focus-visible:ring-green-300 focus-visible:outline-none motion-reduce:transition-none ${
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
                  <span className="inline-flex items-center gap-2">
                    {link.label}
                    {link.href === "/settings" && hasOutdatedPacks && (
                      <span
                        title={strings.dataUpdateTitle}
                        className="inline-block h-2 w-2 rounded-full bg-red-500"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Tombol menu melayang di kanan bawah: teks Menu/Tutup (bukan ikon
          hamburger), tetap di atas menu fullscreen (z-[110]). Smooth dan
          menghormati prefers-reduced-motion. */}
      <button
        type="button"
        onClick={() => setIsMenuOpen((open) => !open)}
        aria-expanded={isMenuOpen}
        aria-controls="mobile-menu"
        aria-label={isMenuOpen ? strings.closeMenu : strings.openMenu}
        className={`fixed right-4 bottom-4 z-[110] flex h-12 min-w-24 items-center justify-center rounded-full px-5 text-sm font-semibold text-white shadow-xl shadow-green-950/40 transition-all duration-300 hover:scale-105 active:scale-95 focus-visible:ring-2 focus-visible:ring-green-300 focus-visible:ring-offset-2 focus-visible:outline-none motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100 lg:hidden ${
          isMenuOpen
            ? "bg-green-950 hover:bg-green-900"
            : "bg-green-700 hover:bg-green-800"
        }`}
      >
        {isMenuOpen ? strings.menuCloseText : strings.menuOpenText}
      </button>
    </>
  );
}
