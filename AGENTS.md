<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project memory (manual — bagian di bawah blok auto di atas; jangan dihapus `next dev`)

### Sumber API (diganti & terverifikasi 2026-12-27)

- **Sumber/dokumentasi sekarang: [dev.islamiccontent.org](https://dev.islamiccontent.org/)** — portal pengembang Islamic Content (docs: <https://dev.islamiccontent.org/docs>).
- **Layanan API yang diambil dari portal itu: QuranEnc** (Encyclopedia of the Noble Qur'an), base **`https://quranenc.com/api/v1`** — persis seperti listing & contoh `curl` di portal tersebut. Docs asli QuranEnc: <https://quranenc.com/en/home/api>, spec machine-readable: <https://quranenc.com/openapi.json> + <https://quranenc.com/llms.txt>. Tanpa auth/sign-up, CORS terbuka, semua angka di response berupa string.
- **PERINGATAN — jangan "ganti base URL ke dev.islamiccontent.org":** portal itu hanya dokumentasi, BUKAN host API. `GET https://dev.islamiccontent.org/api/v1/translation/aya/english_saheeh/1/1` → **404** (terverifikasi). `API_BASE` di `lib/quran/api.ts` **tetap** `https://quranenc.com/api/v1`. Yang berubah hanya sumber dokumentasi/atribusi di README, halaman About, kamus i18n, dan komentar kode.
- Font & teks Arab tidak dari endpoint JSON: font Uthmani Hafs v20 (KFGQPC, `app/fonts/Hafs_20.woff2`) **wajib** dipasangkan dengan teks `Quran_text.csv` hasil konversi di `lib/quran/uthmani-text.json` (`lib/quran/uthmani.ts`, server-only) — itu juga sumber `jumlahAyat` per sura. `arabic_text` dari API hanya fallback.

### Endpoint yang dipakai (`lib/quran/api.ts`, server-only, `'use cache'` + `cacheLife("weeks")`)

| Endpoint | Dipakai untuk |
|---|---|
| `GET /translations/sowar_names?iso_code=id\|ar` | Nama 114 sura Latin (id) + Arab (ar) |
| `GET /translations/list/{en\|id\|ja}` | Pilihan terjemahan per bahasa UI (`SUPPORTED_LANGUAGES` di `lib/quran/translation.ts`; default: en=`english_saheeh`, id=`indonesian_affairs`/Kemenag, ja=`japanese_saeedsato`) |
| `GET /translation/sura/{translation_key}/{no}` | Semua ayat terjemahan satu sura (`result[]`: `id,sura,aya,arabic_text,translation,footnotes`; 404 → `null`) |

### Endpoint tersedia tapi BELUM dipakai (bahan fitur baru, dari openapi.json)

- `GET /translation/aya/{key}/{sura}/{aya}` — satu ayat (+ `?without_footnotes_symbols=1`).
- `GET /translations/languages` · `/isocodes` · `/locales` · `/translations/list/{iso}?localization={ui}` · `/updates?key=` · `/versions/{from}` — katalog 78 terjemahan/58 bahasa (klaim portal), versi & tanggal update.
- `GET /translations/sowar_locales` — ISO nama sura yang tersedia (selain id/ar).
- Audio per-ayat: `https://d.quranenc.com/data/audio/{key}/{sura:03}{aya:03}.mp3` — **hanya key tertentu** (`english_rwwad`, `french_rashid`, `chinese_suliman`, dll; field `audio_path` di `/translations/list`). `indonesian_affairs` → 404 (terverifikasi), jadi tombol audio **tidak boleh** muncul untuk terjemahan tanpa `audio_path`.
- `POST /translations/note` — kirim catatan/koreksi ayat (wajib `translation_key,sura,aya,note`; hanya atas aksi eksplisit pengguna).
- Layanan lain di portal yang sama (belum dipakai): `hadeethenc.com/api/v1` (hadits), `mcp.islamiccontent.org`, SDK `islamic-content-sdk`.

### Arsitektur yang harus dijaga

- `lib/quran/api.ts` + `uthmani.ts` **server-only** (JSON teks besar tidak boleh masuk bundle client). Halaman sura memakai Cache Components: cookie locale/terjemahan adalah runtime API sehingga konten dibungkus `<Suspense>` (shell tetap ter-prerender) — lihat `app/quran-apps/[nomorSurat]/page.tsx`.
- Pengaturan user: cookie (`quran-locale`, `quran-translation`) + `localStorage` (`lib/settings.ts`, last-read `lib/quran/last-read.ts`). PWA `public/sw.js` network-first untuk halaman & API `quranenc.com/api/v1/translation/`.
- Env var **tidak dipakai kode mana pun**. `.env` lama berisi `API_SURAT=https://equran.id/api/v2/surat` (peninggalan sebelum QuranEnc) — abaikan/hapus lokal, jangan dijadikan sumber.

### Saran fitur yang bisa ditambahkan (roadmap, belum dikerjakan — urutan prioritas)

1. **Bagikan & salin ayat + bookmark ayat** — murah: id `ayat-{n}` sudah ada untuk deep-link; tambah tombol client (clipboard/share) dan bookmark `localStorage`. Tanpa API baru.
2. **Cari sura (nama/nomor) + lompat ke ayat** — daftar 114 sura sudah ter-fetch server; saring di client. Pencarian teks terjemahan penuh = mahal (114× fetch per terjemahan, meski ter-cache mingguan) → kerjakan belakangan sebagai route pencarian server.
3. **Ayat hari ini / ayat acak di beranda** — pakai endpoint baru `GET /translation/aya/{key}/{sura}/{aya}` (tambah `getAyaTranslation` di `lib/quran/api.ts`).
4. **Audio per-ayat** — gerbangnya field `audio_path` dari `/translations/list`; tampilkan hanya untuk key ber-audio (mis. `english_rwwad`). UX: tombol play per ayat + putar sura berurutan; perhatikan cache SW & ukuran MP3 di Cloudflare.
5. **Perluas bahasa terjemahan** — pisahkan bahasa terjemahan dari bahasa UI memakai `/translations/languages` + `/translations/list/{iso}?localization={localeUI}`; ganti batasan `SUPPORTED_LANGUAGES` (en/id/ja) yang sekarang mengunci pilihan mengikuti locale UI.
6. **Kirim koreksi ayat** — form kecil per ayat → Server Action/route handler → `POST /translations/note`. Di Workers butuh `fetch` publik (sudah ada flag-nya, lihat bawah).
7. **Bagian Hadits dari portal yang sama** — layanan `hadeethenc.com/api/v1` (kategori → daftar → detail hadits+penjelasan) sebagai `lib/hadith/api.ts` terpisah, meniru pola `lib/quran/`. Ini fitur terbesar; kerjakan terakhir.

### Model branch: `main` ↔ `cloudflare` (WAJIB mirror)

- **`main` = sumber kebenaran kode aplikasi.** `cloudflare` = `main` **+ HANYA file khusus Cloudflare**: `wrangler.jsonc`, `open-next.config.ts`, `public/_headers`, `.dev.vars.example`, blok gitignore cloudflare, dependensi `@opennextjs/cloudflare`+`wrangler` & script `preview/deploy/upload/cf-typegen` di `package.json`, `initOpenNextCloudflareForDev()` di `next.config.ts`, `pnpm-workspace.yaml`.
- Setiap perubahan kode/dokumentasi di `main` **wajib di-mirror ke `cloudflare`** (cherry-pick commit-nya dari `main` adalah cara termudah — file bersama identik di kedua branch, hanya file khusus CF yang berbeda). Jangan mengedit file bersama hanya di satu branch.
- Cek kapan saja: `git diff main cloudflare --stat` **harus hanya** menampilkan file khusus Cloudflare di atas. Commit di kedua branch; jangan push tanpa diminta.
- **Khusus Cloudflare** (`wrangler.jsonc`: worker `quran`, OpenNext): KV incremental cache `NEXT_INC_CACHE_KV` **wajib** karena Cache Components (`'use cache'`) tidak didukung static-assets cache (R2 belum aktif — migrasi ke `r2-incremental-cache` dicatat di `open-next.config.ts`); flag `global_fetch_strictly_public` wajib agar server fetch ke `quranenc.com/api/v1` lolos dari Workers; `nodejs_compat` + `unhandled_rejection_after_microtask_checkpoint` untuk OpenNext/workerd. Verifikasi di branch `cloudflare`: `pnpm lint`, `pnpm preview` (build OpenNext + preview lokal) — jangan deploy tanpa diminta.
- Verifikasi di `main`: `pnpm lint` dan `pnpm build`.
