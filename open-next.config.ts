import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";

// KV incremental cache: diperlukan karena aplikasi memakai
// Cache Components (`'use cache'`), yang tidak didukung
// static-assets incremental cache. R2 belum diaktifkan di akun,
// dan KV langsung tersedia tanpa setup tambahan.
// Untuk beralih ke R2 nanti, ganti dengan import
// `r2-incremental-cache` dan binding NEXT_INC_CACHE_R2_BUCKET
// di wrangler.jsonc.
export default defineCloudflareConfig({
  incrementalCache: kvIncrementalCache,
});
