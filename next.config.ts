import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// Versioning: Major.Page.Feature.HotfixMinorRefactoring (semua angka turunan menjadi 0 jika angka hirarki tertinggi berubah)
// Major: Versi aplikasi
// Page: Nambah Page
// Feature: Nambah fitur tanpa nambah page
// Hotfix: Fix bug fatal!
// Minor: Minor Fix (bug yang ga terlalu mengganggu)
// Refactoring ya refactoring, naon maneh?

const nextConfig: NextConfig = {
  // Cache Components + Partial Prefetching: model caching Next.js 16,
  // data di-cache eksplisit lewat `'use cache'` + `cacheLife` (lihat lib/quran/api.ts).
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;

// Memastikan `next dev` lokal memakai binding Cloudflare (OpenNext).
initOpenNextCloudflareForDev();
