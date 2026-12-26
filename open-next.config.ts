import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";

// R2 incremental cache: diperlukan karena aplikasi memakai
// Cache Components (`'use cache'`), yang tidak didukung
// static-assets incremental cache.
// Bucket `quran-web-app-cache` harus dibuat sekali di akun
// Cloudflare sebelum deploy pertama:
//   npx wrangler r2 bucket create quran-web-app-cache
export default defineCloudflareConfig({
  incrementalCache: r2IncrementalCache,
});
