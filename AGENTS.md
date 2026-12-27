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
| `GET /translation/aya/{translation_key}/{sura}/{aya}` | Satu ayat untuk "Ayat Hari Ini" di beranda (`getAyaTranslation`; posisi dipilih deterministik per hari dari indeks global 6.236 ayat, lihat `components/homepage/verse-of-the-day.tsx`) |
| `POST /translations/note` | Form koreksi ayat langsung ke QuranEnc via Server Action `submitAyaNote` (`lib/quran/note-action.ts`); hanya atas submit eksplisit pengguna |

### Endpoint tersedia tapi BELUM dipakai (bahan fitur baru, dari openapi.json)

- `GET /translations/languages` · `/isocodes` · `/locales` · `/translations/list/{iso}?localization={ui}` · `/updates?key=` · `/versions/{from}` — katalog 78 terjemahan/58 bahasa (klaim portal), versi & tanggal update. **DIPUTUSKAN TIDAK DIKERJAKAN (2026-12-27)** — perluas bahasa terjemahan ditolak pemilik; jangan kerjakan kecuali diminta lagi.
- `GET /translations/sowar_locales` — ISO nama sura yang tersedia (selain id/ar).
- Audio per-ayat: `https://d.quranenc.com/data/audio/{key}/{sura:03}{aya:03}.mp3` — **DIPUTUSKAN TIDAK DIKERJAKAN (2026-12-27)** oleh pemilik. Catatan teknis tetap berlaku bila dibuka lagi: hanya key tertentu (`english_rwwad`, dll; field `audio_path`), `indonesian_affairs` → 404 (terverifikasi).
- Layanan lain di portal yang sama (belum dipakai): `hadeethenc.com/api/v1` (hadits), `mcp.islamiccontent.org`, SDK `islamic-content-sdk`.

### Arsitektur yang harus dijaga

- `lib/quran/api.ts` + `uthmani.ts` **server-only** (JSON teks besar tidak boleh masuk bundle client). Halaman sura memakai Cache Components: cookie locale/terjemahan adalah runtime API sehingga konten dibungkus `<Suspense>` (shell tetap ter-prerender) — lihat `app/quran-apps/[nomorSurat]/page.tsx`.
- **Mode render saat ini: Partial Prerender (SSR teroptimasi), BUKAN SSG murni lagi.** Riwayat: halaman sura pernah SSG (`b14fe21`), lalu pindah ke server rendering + Cache Components sejak overhaul `f777434` (dibangun dengan Next.js 16.5): shell statis cepat + konten dinamis di-stream server, data API lewat `'use cache'` + `cacheLife("weeks")` (revalidasi mingguan, tidak perlu rebuild untuk data baru). Tercatat di changelog `/changelog` entri `optimized-ssr-fresh-data`.
- Pengaturan user: cookie (`quran-locale`, `quran-translation`) + `localStorage` (`lib/settings.ts`, last-read `lib/quran/last-read.ts`, bookmark ayat `lib/quran/bookmarks.ts`). PWA `public/sw.js` network-first untuk halaman & API `quranenc.com/api/v1/translation/`.
- Ukuran font **terpisah dua**: `fontScale` = teks website keseluruhan (root/rem, kunci lama) vs `ayatFontScale` = font ayat Qur'an saja (variabel CSS `--ayat-font-scale`, kelas `.ayat-text`/`.ayat-text-sm` di `app/globals.css`; hanya teks ayat Arab di detail sura + Ayat Hari Ini, **bukan** nama sura/terjemahan/UI). Keduanya diatur dari dua stepper terpisah di **halaman `/settings`** (`app/settings/page.tsx` + `components/settings/settings-panel.tsx`) dan dipasang sebelum paint oleh script di `app/layout.tsx`. `ayatFontScale` sengaja tidak fallback ke `fontScale` lama agar ukuran ayat pengguna lama tidak dobel.
- **Pengaturan adalah halaman `/settings`**, BUKAN popup/FAB (komponen lama `components/layout/settings-fab.tsx` sudah dihapus). `app/settings/page.tsx` adalah Server Component dengan `<Suspense>` (getTranslations + cookie translationKey); isinya `SettingsPanel` client: bahasa aplikasi, 2 ukuran font, pilihan terjemahan, tombol instal aplikasi (butuh `beforeinstallprompt`), catatan tersimpan otomatis.
- **Log Pembaruan** (`app/changelog/page.tsx`, data di `lib/changelog.ts`): timeline kurasi dari riwayat Git `main` (BUKAN semua commit — hanya milestone penting, dikelompokkan), **tanpa hash/tautan commit GitHub** di tampilan (keputusan pemilik 2026-12-27; `commits` sudah dihapus dari tipe & data), 3 bahasa (en/id/ja) di setiap entri, urut terbaru dulu, **pagination maksimal 10 entri per halaman** (`CHANGELOG_PAGE_SIZE = 10`, `?page=`, memakai komponen `Pagination` yang sama dengan prop `query: Record<string,string|undefined>` untuk mempertahankan filter). Ada **filter tag** (`?tag=feature|ui|performance`, daftar di `CHANGELOG_TAGS`; tag `pwa` sudah dihapus — fitur offline masuk `feature`) — filter reset ke halaman 1, pagination membawa `tag`. **Semua pembaruan pada tanggal yang sama digabung menjadi satu entri** (2026-12-27 → satu entri "Pembaruan besar" ber-tag `feature` yang memuat semua info penting untuk pengguna; keputusan pemilik 2026-12-27); saat ini total 7 entri sehingga pagination (10/halaman) belum tampil sampai entri bertambah. Subjudul singkat ("Pembaruan penting untuk aplikasi web Qur'an ini.") tanpa menyebut riwayat Git. Menambah entri baru = tambahkan di AWAL array `CHANGELOG`. **Hanya informasi yang berguna untuk pengguna**: fitur aplikasi, perubahan UI, perbaikan yang terasa, dan perubahan sumber API (mis. QuranEnc/Islamic Content) BOLEH masuk; perubahan developer/tooling internal (mis. upgrade Tailwind, refactor, dokumentasi internal) TIDAK (keputusan pemilik 2026-12-27). **Bahasa singkat dan tidak terlalu teknis** (hindari istilah implementasi seperti Partial Prerendering/Cache Components/localStorage di teks yang tampil; cukup jelaskan manfaat untuk pengguna).
- **Navbar** (`components/layout/navbar.tsx`): desktop = header **fixed** atas (`fixed inset-x-0 top-0`, ruang atas disediakan spacer `h-16` di `app/layout.tsx`) dengan link Home / Baca Qur'an / Bookmark / Pembaruan / Tentang / Pengaturan; mobile (`< md`) = header brand saja + **navigasi pill mengambang modern di bawah layar** (`fixed`, `bottom-[max(1rem,env(safe-area-inset-bottom))]`, `backdrop-blur`, ikon + label pendek `*Short`, status aktif) + spacer bawah `h-28 md:hidden`. Jangan kembali ke `sticky`/posisi yang bergeser saat scroll di mobile; jangan kembalikan tombol hamburger/popup.
- **Menu bookmark** (`app/bookmarks/page.tsx` + `components/quran/bookmarks-card.tsx`): daftar bookmark dari localStorage (`lib/quran/bookmarks.ts`), tetap tampil **walau kosong** dengan penjelasan cara bookmark + CTA mulai baca (dulu kosong = `return null`, sehingga menu tidak ditemukan). Kartu ini **hanya** di `/bookmarks` (dan link navbar), TIDAK lagi di beranda. Tombol per ayat: Salin / Bagikan / Bookmark ayat / Usulkan koreksi (`components/quran/ayat-actions.tsx`).
- **Beranda tidak redundan**: `components/homepage/hero.tsx` hanya menampilkan fitur + **Ayat Hari Ini** (`VerseOfTheDay`) di posisi dulu LastReadCard. Kartu **Terakhir Dibaca** (`LastReadCard`) hanya di halaman `/quran-apps`, dan kartu **Bookmark** hanya di `/bookmarks` (keputusan pemilik 2026-12-27). Beranda juga menampilkan keterangan sumber data (`homeDataSource`, 3 bahasa) dengan tautan ke `https://dev.islamiccontent.org/`.
- **Footer** (`components/layout/footer.tsx`): hanya brand "Qur'an Web", tagline, dan copyright — **tanpa navigasi** (link Home/Baca/Bookmark/Pembaruan/Tentang/Pengaturan dihapus karena duplikat navbar, keputusan pemilik 2026-12-27).
- **`<html suppressHydrationWarning>`** di `app/layout.tsx` wajib menyertai script `font-scale-init` (beforeInteractive) yang mengubah `style` root sebelum hidrasi — tanpa itu React memunculkan warning hydration mismatch (sesuai panduan Next.js "Preventing flash before hydration").
- **`<html data-scroll-behavior="smooth">`** di `app/layout.tsx` wajib karena `app/globals.css` memakai `html { scroll-behavior: smooth; }` — tanpa atribut ini Next.js tidak menonaktifkan smooth scroll saat navigasi sehingga pindah menu navbar tidak langsung kembali ke paling atas (panduan: `node_modules/next/dist/docs/messages/missing-data-scroll-behavior.md`).
- **Backup `.ldquran`** (`lib/backup.ts` + `components/settings/data-backup.tsx`, tampil di `/settings` bagian "Cadangkan & Pindahkan Data" dengan anchor `id="backup"`, dan diumumkan lewat banner info di beranda `Hero` yang menaut ke `/settings#backup` — string `homeBackupTitle/homeBackupDesc/homeBackupCta`): format JSON `{ format:"ldquran", version:1, app:"quran-web-app", exportedAt, data:{ settings, bookmarks, lastRead } }` — nama file `quran-web-backup-YYYY-MM-DD.ldquran`, MIME `application/json`. Menyertakan SEMUA data lokal: `quran-web:settings` (`fontScale`, `ayatFontScale`, `translationKey`, `locale`), `quran-web:bookmarks`, `quran-web:last-read`. Export = Blob download; import = `<input type="file" accept=".ldquran,application/json">`, validasi ketat (`parseBackup`: magic/version/tipe tiap field, versi lebih baru → error khusus), lalu `applyBackup` mengganti data lokal, menulis cookie `quran-locale` & `quran-translation`, memicu event, dan `router.refresh()`. Konstanta kunci storage: `SETTINGS_STORAGE_KEY`, `BOOKMARKS_STORAGE_KEY`, `LAST_READ_STORAGE_KEY`. Status notifikasi data-backup disimpan sebagai kode (`exported`/`imported`/`invalid`/`version`), BUKAN string terjemahan yang sudah di-resolve, agar pesan ikut berganti bahasa saat import mengganti locale aktif (bug fix 2026-12-27).
- **Tailwind CSS 4.3.5+** wajib (minimal > 4.1.18): `@tailwindcss/node` versi lama memanggil `module.register()` yang memicu Node `DEP0205 DeprecationWarning` saat build/dev. Setelah update ke 4.3.5 warning hilang (terverifikasi `NODE_OPTIONS=--trace-deprecation pnpm build` → 0 kemunculan). Jangan turunkan ke 4.1.x.
- Env var **tidak dipakai kode mana pun**. `.env` lama berisi `API_SURAT=https://equran.id/api/v2/surat` (peninggalan sebelum QuranEnc) — abaikan/hapus lokal, jangan dijadikan sumber.

### Fitur (disetujui & dikerjakan 2026-12-27, kecuali yang ditandai dilewati)

1. ✅ **Bagikan/salin ayat + bookmark ayat** — `components/quran/ayat-actions.tsx` (clipboard/`navigator.share` ke `#ayat-N`, bookmark `localStorage` via `lib/quran/bookmarks.ts`); daftar bookmark tampil di beranda (`components/quran/bookmarks-card.tsx`, hanya muncul bila ada bookmark).
2. ✅ **Cari sura + lompat ke ayat** — pencarian server-side `?q=` di daftar sura (nama Latin/Arab/nomor; `Pagination` mempertahankan `q`); `components/quran/jump-to-ayat.tsx` di halaman sura.
3. ✅ **Ayat Hari Ini** — `components/homepage/verse-of-the-day.tsx` memakai `getAyaTranslation`.
4. ❌ Audio per-ayat — **ditolak pemilik, jangan dikerjakan** kecuali diminta lagi.
5. ❌ Perluas bahasa terjemahan — **ditolak pemilik, jangan dikerjakan** kecuali diminta lagi.
6. ✅ **Dua form umpan balik** — (a) koreksi terjemahan per ayat dikirim **langsung ke QuranEnc** (`POST /translations/note`, Server Action `lib/quran/note-action.ts`); (b) saran untuk website ini ke pengembang di **novalsofyan.business@gmail.com** di halaman About (`components/feedback/website-feedback-form.tsx`) — lewat `mailto:` karena repo tidak punya kredensial email server (SMTP/Resend) dan Workers tidak bisa SMTP; tidak ada yang terkirim sebelum pengguna menekan kirim di aplikasi emailnya.
7. **Bagian Hadits dari portal yang sama** — layanan `hadeethenc.com/api/v1` (kategori → daftar → detail hadits+penjelasan) sebagai `lib/hadith/api.ts` terpisah, meniru pola `lib/quran/`. Ini fitur terbesar; kerjakan terakhir (belum disetujui).

### Model branch: `main` ↔ `cloudflare` (WAJIB mirror)

- **`main` = sumber kebenaran kode aplikasi.** `cloudflare` = `main` **+ HANYA file khusus Cloudflare**: `wrangler.jsonc`, `open-next.config.ts`, `public/_headers`, `.dev.vars.example`, dependensi `@opennextjs/cloudflare`+`wrangler` & script `preview/deploy/upload/cf-typegen` di `package.json`, `initOpenNextCloudflareForDev()` di `next.config.ts`, `pnpm-workspace.yaml`. (Blok ignore `.open-next`/`.wrangler`/`.dev.vars` di `.gitignore` sengaja ada di **kedua** branch agar artefak build Cloudflare tidak muncul sebagai untracked saat di `main`.)
- Setiap perubahan kode/dokumentasi di `main` **wajib di-mirror ke `cloudflare`** (cherry-pick commit-nya dari `main` adalah cara termudah — file bersama identik di kedua branch, hanya file khusus CF yang berbeda). Jangan mengedit file bersama hanya di satu branch.
- Cek kapan saja: `git diff main cloudflare --stat` **harus hanya** menampilkan file khusus Cloudflare di atas. Commit di kedua branch; jangan push tanpa diminta.
- **Khusus Cloudflare** (`wrangler.jsonc`: worker `quran`, OpenNext): KV incremental cache `NEXT_INC_CACHE_KV` **wajib** karena Cache Components (`'use cache'`) tidak didukung static-assets cache (R2 belum aktif — migrasi ke `r2-incremental-cache` dicatat di `open-next.config.ts`); flag `global_fetch_strictly_public` wajib agar server fetch ke `quranenc.com/api/v1` lolos dari Workers; `nodejs_compat` + `unhandled_rejection_after_microtask_checkpoint` untuk OpenNext/workerd. Verifikasi di branch `cloudflare`: `pnpm lint`, `pnpm preview` (build OpenNext + preview lokal) — jangan deploy tanpa diminta.
- Verifikasi di `main`: `pnpm lint` dan `pnpm build`.
