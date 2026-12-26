import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { cookies } from "next/headers";
import Script from "next/script";
import "./globals.css";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import ServiceWorkerRegister from "@/components/service-worker-register";
import SettingsFab from "@/components/layout/settings-fab";
import { getTranslations } from "@/lib/quran/api";
import { TRANSLATION_COOKIE } from "@/lib/quran/translation";
import { getLocale } from "@/lib/i18n/server";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    template: "%s | Qur'an Web",
    default: "Qur'an Web",
  },
  description: "Qur'an Web by Lucid Dreamworks Dev ✨.",
  appleWebApp: {
    capable: true,
    title: "Qur'an Web",
  },
  icons: {
    // favicon.ico ditangani otomatis lewat file convention `app/favicon.ico`.
    apple: "/img/apple-touch-icon.png",
    other: [
      {
        rel: "mask-icon",
        url: "/img/web-app-manifest-512x512.png",
        color: "#FFFFFF",
      },
    ],
  },
  // `<link rel="manifest">` dibuat otomatis dari `app/manifest.ts`.
};

// Viewport & theme-color dipisah dari `metadata` sejak Next.js 14.
export const viewport: Viewport = {
  themeColor: "#14532D",
};

/**
 * Popup pengaturan di-render server (SSR) di dalam <Suspense>: daftar
 * terjemahan berasal dari cache, kunci aktif dibaca dari cookie request.
 * Membungkusnya di Suspense membuat hanya bagian ini yang dinamis —
 * shell halaman lain tetap statis/ter-prerender.
 */
async function SettingsSection() {
  const translations = await getTranslations();
  const cookieStore = await cookies();
  const initialLocale = await getLocale();
  const initialTranslationKey =
    cookieStore.get(TRANSLATION_COOKIE)?.value ?? "";

  return (
    <SettingsFab
      translations={translations}
      initialTranslationKey={initialTranslationKey}
      initialLocale={initialLocale}
    />
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={poppins.variable}>
      <body className="font-sans antialiased">
        {/* Terapkan ukuran font tersimpan sebelum paint pertama agar tidak kedip. */}
        <Script id="font-scale-init" strategy="beforeInteractive">
          {`try{var s=JSON.parse(window.localStorage.getItem("quran-web:settings")||"{}");if(s.fontScale){document.documentElement.style.fontSize=(16*s.fontScale)+"px"}if(s.ayatFontScale){document.documentElement.style.setProperty("--ayat-font-scale",String(s.ayatFontScale))}}catch(e){}`}
        </Script>
        <ServiceWorkerRegister />
        <Suspense fallback={null}>
          <SettingsSection />
        </Suspense>
        <div className="flex min-h-dvh flex-col">
          <Navbar />
          {children}
          <Suspense fallback={null}>
            <Footer />
          </Suspense>
        </div>
      </body>
    </html>
  );
}
