import FooterYear from "./footer-year";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/server";

export default async function Footer() {
  const strings = dictionaries[await getLocale()];

  return (
    <footer className="bg-green-950 text-green-100">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 text-center sm:px-6 md:text-left">
        <p className="text-sm font-bold text-white">Qur&apos;an Web</p>
        <p className="mt-1 text-xs text-green-300">{strings.footerTagline}</p>
      </div>
      <div className="border-t border-white/10">
        {/* pb-24 di mobile memberi ruang untuk tombol hamburger melayang
            (kanan bawah) agar tidak menutupi teks footer. */}
        <p className="mx-auto w-full max-w-6xl px-4 pt-4 pb-24 text-center text-xs text-green-300 sm:px-6 md:pb-4 md:text-left">
          &copy; <FooterYear /> Lucid Dreamworks Dev ☕.
        </p>
      </div>
    </footer>
  );
}
