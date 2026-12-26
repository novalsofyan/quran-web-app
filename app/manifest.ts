import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Quran Apps",
    short_name: "Quran",
    description: "Aplikasi Quran",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#14532D",
    icons: [
      {
        src: "/img/web-app-manifest-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/img/web-app-manifest-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
