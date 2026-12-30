import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import ServiceWorkerRegister from "@/components/service-worker-register";
import ThemeSync from "@/components/theme-sync";
import LocaleSync from "@/components/locale-sync";
import OfflineManifestCheck from "@/components/offline-manifest-check";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

// Metadata root harus statis: route framework (/_not-found dst.)
// mewarisi metadata layout dan wajib bisa di-prerender (lihat
// node_modules/next/dist/docs/messages/blocking-prerender-metadata-dynamic.md).
// Judul/deskripsi per halaman yang terlokalisasi ada di generateMetadata
// tiap halaman; LocaleSync di client menjaga semuanya (termasuk default
// ini) tetap mengikuti bahasa aktif saat navigasi client & offline.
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // suppressHydrationWarning: script `font-scale-init` mengubah atribut
  // `style` <html> sebelum hidrasi (pola resmi Next.js "Preventing flash
  // before hydration") sehingga React tidak menganggapnya mismatch.
  // data-scroll-behavior="smooth": CSS memakai `scroll-behavior: smooth`;
  // atribut ini memberi tahu Next.js agar menonaktifkan smooth scroll saat
  // navigasi sehingga pindah menu navbar langsung kembali ke paling atas.
  return (
    <html
      lang="en"
      className={poppins.variable}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
    >
      <body className="font-sans antialiased">
        {/* Terapkan ukuran font tersimpan sebelum paint pertama agar tidak kedip. */}
        <Script id="font-scale-init" strategy="beforeInteractive">
          {`try{var s=JSON.parse(window.localStorage.getItem("quran-web:settings")||"{}");var d=s.theme==="dark"||(s.theme!=="light"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light";if(s.locale&&["en","id","ja"].indexOf(s.locale)>-1){document.documentElement.lang=s.locale}if(s.fontScale){document.documentElement.style.fontSize=(16*s.fontScale)+"px"}if(s.ayatFontScale){document.documentElement.style.setProperty("--ayat-font-scale",String(s.ayatFontScale))}}catch(e){}`}
        </Script>
        <ServiceWorkerRegister />
        <ThemeSync />
        <LocaleSync />
        <OfflineManifestCheck />
        <div className="flex min-h-dvh flex-col">
          <Navbar />
          {/* Ruang untuk header fixed (h-16) agar konten tidak tertutup. */}
          <div aria-hidden="true" className="h-16 shrink-0" />
          {children}
          <Suspense fallback={null}>
            <Footer />
          </Suspense>
        </div>
      </body>
    </html>
  );
}
