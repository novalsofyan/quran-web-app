"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/client";

function isActive(pathname: string, href: string): boolean {
  const path = href.split("?")[0];
  return path === "/" ? pathname === "/" : pathname.startsWith(path);
}

type NavIconName =
  | "home"
  | "book"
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
  const pathname = usePathname();
  const strings = dictionaries[useLocale()];
  const navLinks: {
    label: string;
    /** Label pendek untuk pill navigasi mobile (6 item). */
    shortLabel: string;
    href: string;
    icon: NavIconName;
  }[] = [
    {
      label: strings.navHome,
      shortLabel: strings.navHomeShort,
      href: "/",
      icon: "home",
    },
    {
      label: strings.navRead,
      shortLabel: strings.navReadShort,
      href: "/quran-apps?page=1",
      icon: "book",
    },
    {
      label: strings.navBookmarks,
      shortLabel: strings.navBookmarksShort,
      href: "/bookmarks",
      icon: "bookmark",
    },
    {
      label: strings.navChangelog,
      shortLabel: strings.navChangelogShort,
      href: "/changelog",
      icon: "changelog",
    },
    {
      label: strings.navAbout,
      shortLabel: strings.navAboutShort,
      href: "/about",
      icon: "info",
    },
    {
      label: strings.navSettings,
      shortLabel: strings.navSettingsShort,
      href: "/settings",
      icon: "settings",
    },
  ];

  const linkClassName = (href: string) =>
    `inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ${
      isActive(pathname, href)
        ? "bg-white text-green-900 shadow-sm"
        : "text-green-50 hover:bg-white/10 hover:text-white"
    }`;

  return (
    <>
      {/* Header fixed agar tidak ikut bergeser/ter-scroll di mobile; ruang
          atasnya disediakan oleh spacer `h-16` di app/layout.tsx. */}
      <header className="fixed inset-x-0 top-0 z-40 bg-green-900 shadow-md">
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

      {/* Navigasi mobile: pill mengambang di bawah layar (modern, ikon + label). */}
      <nav
        aria-label="Navigasi utama"
        className="fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 mx-auto flex w-[calc(100%-1.5rem)] max-w-md items-center justify-between gap-0.5 rounded-full border border-white/10 bg-green-900/95 px-1.5 py-2 text-green-100 shadow-2xl shadow-green-950/30 backdrop-blur-md md:hidden"
      >
        {navLinks.map((link) => {
          const active = isActive(pathname, link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1.5 text-[9px] font-semibold tracking-tight transition-all duration-300 focus-visible:ring-2 focus-visible:ring-green-300 focus-visible:outline-none sm:text-[10px] ${
                active
                  ? "bg-white text-green-900 shadow-sm"
                  : "text-green-100 hover:bg-white/10"
              }`}
            >
              <NavIcon name={link.icon} />
              <span className="max-w-full truncate">{link.shortLabel}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
