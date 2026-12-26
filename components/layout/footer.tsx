import Link from "next/link";
import FooterYear from "./footer-year";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/server";

export default async function Footer() {
  const strings = dictionaries[await getLocale()];

  return (
    <footer className="bg-green-950 text-green-100">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-4 px-4 py-8 text-center sm:px-6 md:flex-row md:justify-between md:text-left">
        <div>
          <p className="text-sm font-bold text-white">Qur&apos;an Web</p>
          <p className="mt-1 text-xs text-green-300">{strings.footerTagline}</p>
        </div>
        <nav aria-label="Footer" className="flex items-center gap-1 text-sm">
          <Link href="/" className="rounded-full px-3 py-1.5 transition-colors duration-300 hover:bg-white/10">
            {strings.navHome}
          </Link>
          <Link href="/quran-apps?page=1" className="rounded-full px-3 py-1.5 transition-colors duration-300 hover:bg-white/10">
            {strings.navRead}
          </Link>
          <Link href="/bookmarks" className="rounded-full px-3 py-1.5 transition-colors duration-300 hover:bg-white/10">
            {strings.navBookmarks}
          </Link>
          <Link href="/changelog" className="rounded-full px-3 py-1.5 transition-colors duration-300 hover:bg-white/10">
            {strings.navChangelog}
          </Link>
          <Link href="/about" className="rounded-full px-3 py-1.5 transition-colors duration-300 hover:bg-white/10">
            {strings.navAbout}
          </Link>
          <Link href="/settings" className="rounded-full px-3 py-1.5 transition-colors duration-300 hover:bg-white/10">
            {strings.navSettings}
          </Link>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto w-full max-w-6xl px-4 py-4 text-center text-xs text-green-300 sm:px-6 md:text-left">
          &copy; <FooterYear /> Lucid Dreamworks Dev ☕.
        </p>
      </div>
    </footer>
  );
}
