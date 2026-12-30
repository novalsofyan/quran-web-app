// Isi halaman /privacy dan /terms dalam tiga bahasa (id/en/ja).
// Ditulis sesuai implementasi kode: cookie, localStorage, service worker,
// backup .ldquran, form koreksi QuranEnc, GPS, sensor kompas, header IP
// hosting, Open-Meteo Geocoding, BigDataCloud reverse geocode, cache KV
// Cloudflare/OpenNext, dan hosting Vercel + Cloudflare Workers.

import type { Locale } from "@/lib/i18n/dictionaries";

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface LegalDocument {
  eyebrow: string;
  title: string;
  effectiveDate: string;
  intro: string[];
  sections: LegalSection[];
  contactHeading: string;
  contactBody: string;
}

export const LEGAL: Record<Locale, { privacy: LegalDocument; terms: LegalDocument }> = {
  en: {
    privacy: {
      eyebrow: "Privacy",
      title: "Privacy Policy",
      effectiveDate: "Effective date: 31 December 2026",
      intro: [
        "This Privacy Policy explains what data the Qur'an Web app processes, why, where it is stored, how long it is kept, to whom it is sent, and how you can delete it. The app has no accounts, ads, analytics, or trackers. Some data stays in your browser on this device, and some is sent to other services only when you use a feature that needs it (for example searching for a city, using GPS, sending a verse correction, or reporting a tajwid color error). We do not claim that no data is processed at all.",
      ],
      sections: [
        {
          heading: "1. Data stored on your device",
          paragraphs: [
            "Except for the cookies below, the data in this list stays in your browser on this device and is not sent to our servers. You can delete it by clearing site data in your browser settings.",
          ],
          bullets: [
            "App settings (`localStorage` key `quran-web:settings`) — app language, theme choice (follow device, light, or dark), website text size, Qur'an verse text size, translation choice, Qur'an text choice, bookmark group order, reading tab (Surah/Juz), and tajwid color setting including whether the ALPHA warning was accepted. Kept until you change it or clear site data.",
            "Cookies `quran-locale`, `quran-translation`, `quran-text`, `quran-tajwid`, and `quran-read-mode` — your language, translation choice, Qur'an text choice, whether tajwid colors are on (set only when the toggle is on and the ALPHA warning was accepted), and the chosen reading tab (Surah or Juz). They are used so pages rendered on the server appear in the correct language and settings. These cookies are sent to our server with each page request (they only contain short codes, for example `id`, `indonesian_affairs`, `uthmani`, `1`). They expire after 1 year and can be deleted in your browser settings.",
            "Verse bookmarks (`localStorage` key `quran-web:bookmarks`) — surah number, Latin surah name, verse number, a translation snippet of at most 180 characters, and the time the bookmark was created. Kept until you remove the bookmark or clear site data.",
            "Last read (`localStorage` key `quran-web:last-read`) — surah number, Latin surah name, verse number, and the time it was saved. It is saved only when you press the “Save last read” button, never automatically. Kept until you clear it (the remove button on the Last Read card) or clear site data.",
            "Saved location (`localStorage` key `quran-web:location`) — filled only when you choose a city manually or use GPS. For a manual city: coordinates (latitude/longitude), city name, country, country code, and source “manual”. For GPS: coordinates, place/city/region names, country, country code, and source “gps” when the names were obtained from BigDataCloud. The IP estimate and the default Jakarta location are never stored. Delete it with “Change location”, then “Remove city choice”, or by clearing site data.",
            "Service worker cache (Cache Storage, current shell cache name `quran-app-v9`) — a copy of pages and app assets you have opened so the app can still open offline. QuranEnc data is fetched through the server, so this browser cache contains only pages and assets from this site. It is removed when you clear site data or unregister the service worker.",
            "Offline packages (Cache Storage, cache names `quran-pack-<package>-<version>`, for example `quran-pack-base-1.2.5`, plus temporary `quran-pack-<package>-staging-<version>` caches during a download) — optional packages you download yourself in the installed app's Settings (pressing a download button is the only way they are fetched; nothing is downloaded automatically). The basic package contains all pages, app files (JS/CSS) and fonts, tajwid data, and the active Qur'an text and translation, as JSON and page copies; optional packages contain other Qur'an texts and translations. Surah and juz pages are then rendered on your device from this stored JSON, including surahs you have never opened. When you download a newer version of a package, the old cache for that package is deleted only after the new download is complete; updating the app or its service worker never deletes package caches. Delete a package with its Delete button in Settings, or remove everything by clearing site data. When a download starts, the app also requests persistent storage (`navigator.storage.persist()`) so the browser is less likely to evict these packages automatically; the browser decides whether to grant it. Each data package carries a content hash as its version, so only packages whose contents changed are marked outdated.",
            "Offline package records (`localStorage` key `quran-web:offline-packs`, plus `quran-web:offline-manifest` for the last package list) — which packages are installed on this device, their version, size, and download time, and the text/translation bundled in the basic package. No personal data. Kept until you delete the package or clear site data.",
            "Backup file `.ldquran` — created only when you press the export button. It contains all app settings (including Qur'an text choice, reading tab, and tajwid setting), bookmarks, last read, and the saved location (chosen city or GPS result). The file is downloaded to the place you choose on your device (for example `quran-web-backup-YYYY-MM-DD.ldquran`) and is not uploaded to our servers. When you import it, the app reads the file in your browser and replaces all settings, bookmarks, last read, and saved location on this device.",
          ],
        },
        {
          heading: "2. Location, GPS, IP, city search, BigDataCloud, and compass",
          paragraphs: [
            "The /shalat page uses location to calculate prayer times and the qibla direction. Sources are tried in this order: saved location (chosen city or GPS), GPS, an estimate from your IP address, then Jakarta as the default. Prayer time and qibla calculations run on your device and are not sent to the server.",
            "GPS: the browser is asked for your location only after you press “Use GPS”, and then asks for permission. The request uses high accuracy, a 10-second timeout, and does not reuse an old cached browser position. Coordinates are saved on your device immediately and used to calculate prayer times and the qibla direction. To show a place name, the coordinates and a language code (matching the app language) are sent directly from your browser to the BigDataCloud reverse geocode service (`api.bigdatacloud.net/data/reverse-geocode-client`), with an 8-second timeout and without browser caching. Like any internet request, BigDataCloud also receives your IP address and standard request headers. The place, city, region, country, and country code returned are then saved on your device. This name lookup runs only for newly obtained GPS coordinates, never on the server, and never for saved coordinates. If the lookup fails or times out, the page shows “My location” with coordinates, and prayer times and qibla keep working. If permission is denied, the request times out, or GPS fails, the app falls back to the previous location source (saved city, IP estimate, or default).",
            "IP estimate: when /shalat is opened, the server reads geolocation request headers that may be provided by the hosting provider: `x-vercel-ip-latitude`, `x-vercel-ip-longitude`, `x-vercel-ip-city`, `x-vercel-ip-country`, or their Cloudflare equivalents `cf-iplatitude`, `cf-iplongitude`, `cf-ipcity`, `cf-ipcountry`. These headers are used only to estimate the location for that request. The app does not save them to a database, localStorage, or app logs. No third-party IP lookup service is used. On localhost or when the headers are missing, the Jakarta default is used. Your IP address is still processed by the hosting provider as part of the service (see section 5).",
            "City search: the “Change location” dialog sends your search text, the result limit (5), the language code, and the JSON format to the Open-Meteo Geocoding API (`geocoding-api.open-meteo.com/v1/search`) directly from your browser, only when you press Search or Enter. Open-Meteo also receives your IP address and standard request headers. Clicking a result updates the prayer times, qibla, and time zone, and saves that city on your device. Open-Meteo processes requests under its own terms and privacy policy.",
            "If GPS and IP are unavailable, Jakarta prayer times are shown with the “Default” label.",
            "Qibla compass: after you press the compass button (and grant permission if your browser asks), the app reads your device's direction sensor (device orientation) only on your device to rotate the compass display. The sensor data is never stored or sent anywhere.",
          ],
        },
        {
          heading: "3. Qur'an text sources, QuranEnc, and corrections",
          paragraphs: [
            "The Qur'an text in the Uthmani Madinah, Indonesian Standard (MSI), and IndoPak editions, together with their fonts, is bundled with the app and served from this app's server; reading them does not contact any external text provider. Translations, footnotes, surah names, and the verse of the day are fetched by this app's server from the QuranEnc API at quranenc.com (documented through dev.islamiccontent.org). Your browser does not contact quranenc.com directly; the server does, so the IP address QuranEnc receives is the server's IP address, not yours. Like any web request, QuranEnc still receives the server's IP address and standard request headers. QuranEnc responses are cached temporarily in server-side storage (Cloudflare KV through OpenNext, binding `NEXT_INC_CACHE_KV`), refreshed about every 7 days and kept for at most 30 days. This cache contains only public Qur'an text and translations, not personal data.",
            "The “Suggest a verse/translation correction” form sends your correction note about a verse or its translation (required, up to 2000 characters), suggested text or translation (optional, up to 2000 characters), name (optional, up to 100 characters), email (optional, up to 200 characters, format-validated), surah number, verse number, and translation key through a server action on this app to QuranEnc, a third party (not the app developer) (`POST https://quranenc.com/api/v1/translations/note`), along with the fixed source label `quran-web-app (Lucid Dreamworks Dev)`. Data is sent only when you press the submit button. The app server does not store the form content; it forwards it to QuranEnc, which processes it under its own policies.",
          ],
        },
        {
          heading: "4. Feedback form, email, and tajwid color reports",
          paragraphs: [
            "The suggestion form on the About page only prepares a `mailto:` link to novalsofyan.business@gmail.com containing your name (if filled), your message, and the address of the page you are on; pressing submit opens your email app. Nothing is sent to our server or to anyone else until you press send in your email app. After that, the email content is processed by your email provider and by the developer's email provider. External links (such as GitHub Code, open-meteo.com, bigdatacloud.com, and dev.islamiccontent.org) only navigate to those sites when you click them.",
            "The copy and share buttons on each verse only use your browser or device clipboard or share sheet. The verse text is not sent to our server.",
            "The “Report a tajwid color error to the developer” button (under a verse and inside the tajwid color panel) only prepares a `mailto:` link to novalsofyan.business@gmail.com containing the surah, verse, and the tajwid law names for that verse; nothing is sent until you press send in your email app. This report goes to the app developer, not to QuranEnc.",
          ],
        },
        {
          heading: "5. Hosting and technical data",
          paragraphs: [
            "This site runs on two hosting platforms: Vercel and Cloudflare Workers. Each hosting provider may process your IP address, request metadata (such as time, page address, browser/user-agent, and cookies sent), and operational logs to deliver and secure the site, under its own privacy policy (Vercel: vercel.com/legal/privacy-policy; Cloudflare: cloudflare.com/policies/privacy). The app code does not use third-party analytics, advertising, or trackers.",
            "The IP geolocation headers from the hosting providers are read only when /shalat is opened (see section 2) and are not stored by the app. The server-side cache for QuranEnc data is stored in Cloudflare KV (binding `NEXT_INC_CACHE_KV`) and contains only public QuranEnc API responses (Qur'an text and translations), with no personal data.",
            "There are no accounts or logins, and the app does not store personal data in a server database.",
          ],
        },
        {
          heading: "6. Your choices and deletion",
          paragraphs: [
            "Change language, translation, Qur'an text, font sizes, theme, and tajwid colors on the Settings page, and the reading tab (Surah/Juz) on the Read Qur'an page; all are stored only on your device.",
            "Remove bookmarks on the Bookmarks page. Remove last read with the remove button on the Last Read card. Remove the saved location with “Change location”, then “Remove city choice”.",
            "Clear all local data (localStorage, cookies, and Cache Storage) from your browser's site data settings. You can also unregister the service worker there.",
            "Remove offline packages individually with the Delete buttons in Settings (installed app), or all of them by clearing site data.",
            "Revoke location or motion/orientation permission in your browser or device settings.",
            "Delete any exported `.ldquran` backup file from your device yourself.",
            "Data already sent to QuranEnc (verse correction), Open-Meteo (city search text), or BigDataCloud (GPS coordinates) cannot be deleted from your device; contact those services or the developer's email if needed.",
            "The app does not sell data and does not use analytics or advertising trackers.",
          ],
        },
        {
          heading: "7. Changes to this policy",
          paragraphs: [
            "If the app's data handling changes, this page will be updated with a new effective date.",
          ],
        },
      ],
      contactHeading: "Contact",
      contactBody:
        "Questions about this policy or your data: novalsofyan.business@gmail.com.",
    },
    terms: {
      eyebrow: "Terms",
      title: "Terms of Service",
      effectiveDate: "Effective date: 31 December 2026",
      intro: [
        "By using Qur'an Web, you agree to these Terms. If you do not agree, do not use the app.",
      ],
      sections: [
        {
          heading: "1. The service",
          paragraphs: [
            "Qur'an Web is a free web app for reading the Qur'an and for viewing prayer times and the qibla direction. Prayer times are calculated on your device using the adhan library, based on your coordinates and the calculation method you choose. Results can differ from the schedule of your local mosque or religious authority. Use them as a guide, not as a replacement for local guidance.",
            "The qibla bearing is calculated from the Kaaba in Makkah. The compass feature depends on your device sensor and calibration. Device compasses use magnetic north, while the qibla bearing is calculated from true north; the difference varies by region and the compass may be inaccurate.",
          ],
        },
        {
          heading: "2. Location and third-party services",
          paragraphs: [
            "Offline packages are optional downloads that you start yourself in the installed app's Settings. They are stored only on your device; you are responsible for the storage space they use and may delete them at any time in Settings. Downloaded content remains subject to sections 2–3, and packages may need to be downloaded again after an app update or when you clear site data.",
            "Location features use the hosting provider's IP geolocation headers, browser GPS, the Open-Meteo Geocoding API (open-meteo.com) for city search, and the BigDataCloud reverse geocode service (bigdatacloud.net) for GPS place names. Open-Meteo and BigDataCloud process requests under their own terms and privacy policies. Translations come from the QuranEnc API; the Qur'an texts are bundled from their official sources (Uthmani Madinah/KFGQPC, Kemenag/LPMQ for MSI, QUL/Quran.com for IndoPak). The site is hosted on Vercel and Cloudflare Workers. See the Privacy Policy for details on what is processed.",
          ],
        },
        {
          heading: "3. Content and intellectual property",
          paragraphs: [
            "Qur'an text, fonts, tajwid color data, and translations belong to their respective providers (including QuranEnc, the King Fahd Glorious Qur'an Printing Complex, Kemenag/LPMQ, QUL/Quran.com, QuranWBW, quran-ws/quran-tajweed under CC BY 4.0, and translation publishers). The app's source code is published on GitHub under its repository license. You may not claim ownership of third-party content.",
          ],
        },
        {
          heading: "4. No warranty",
          paragraphs: [
            "The app is provided “as is” and “as available”. We do not guarantee that prayer times, qibla direction, translations, or the service itself are error-free or always available.",
          ],
        },
        {
          heading: "5. Limitation of liability",
          paragraphs: [
            "To the extent permitted by applicable law, the developer is not liable for losses arising from use of or inability to use the app, including reliance on prayer time or qibla results.",
          ],
        },
        {
          heading: "6. Changes",
          paragraphs: [
            "These Terms may be updated. The updated version is shown on this page with a new effective date.",
          ],
        },
      ],
      contactHeading: "Contact",
      contactBody:
        "Questions about these Terms: novalsofyan.business@gmail.com.",
    },
  },
  id: {
    privacy: {
      eyebrow: "Privasi",
      title: "Kebijakan Privasi",
      effectiveDate: "Tanggal berlaku: 31 Desember 2026",
      intro: [
        "Kebijakan Privasi ini menjelaskan data apa yang diproses aplikasi Qur'an Web, untuk apa, di mana disimpan, berapa lama, dikirim ke siapa, dan cara menghapusnya. Aplikasi ini tidak punya akun, iklan, analitik, atau pelacak. Sebagian data hanya tersimpan di browser perangkatmu, dan sebagian dikirim ke layanan lain hanya saat kamu memakai fitur yang membutuhkannya (misalnya mencari kota, memakai GPS, mengirim koreksi ayat, atau melaporkan warna tajwid). Kami tidak mengklaim bahwa tidak ada data yang diproses sama sekali.",
      ],
      sections: [
        {
          heading: "1. Data yang tersimpan di perangkatmu",
          paragraphs: [
            "Kecuali cookie di bawah, data dalam daftar ini tersimpan di browser pada perangkat ini dan tidak dikirim ke server kami. Kamu bisa menghapusnya dengan menghapus data situs di pengaturan browser.",
          ],
          bullets: [
            "Pengaturan aplikasi (`localStorage` kunci `quran-web:settings`) — bahasa aplikasi, pilihan tema (ikut perangkat, terang, atau gelap), ukuran teks website, ukuran teks ayat Qur'an, pilihan terjemahan, pilihan teks Al-Qur'an, urutan kelompok bookmark, tab baca (Surah/Juz), serta pengaturan tajwid warna termasuk apakah peringatan ALPHA sudah disetujui. Tetap tersimpan sampai kamu mengubahnya atau menghapus data situs.",
            "Cookie `quran-locale`, `quran-translation`, `quran-text`, `quran-tajwid`, dan `quran-read-mode` — bahasa, pilihan terjemahan, pilihan teks Al-Qur'an, status tajwid warna (hanya bernilai aktif bila toggle menyala dan peringatan ALPHA sudah disetujui), dan tab baca yang dipilih (Surah atau Juz). Dipakai agar halaman yang dibuat server tampil dalam bahasa dan pengaturan yang benar. Cookie ini dikirim ke server kami setiap kali kamu membuka halaman (isinya hanya kode pendek, misalnya `id`, `indonesian_affairs`, `uthmani`, `1`). Berlaku 1 tahun dan bisa dihapus lewat pengaturan browser.",
            "Bookmark ayat (`localStorage` kunci `quran-web:bookmarks`) — nomor surat, nama surat Latin, nomor ayat, cuplikan terjemahan maksimal 180 karakter, dan waktu bookmark dibuat. Tetap tersimpan sampai kamu menghapus bookmark atau data situs.",
            "Terakhir dibaca (`localStorage` kunci `quran-web:last-read`) — nomor surat, nama surat Latin, nomor ayat, dan waktu penyimpanan. Hanya disimpan saat kamu menekan tombol “Simpan terakhir baca”, tidak pernah otomatis. Tetap tersimpan sampai kamu menghapusnya (tombol hapus di kartu Terakhir Dibaca) atau menghapus data situs.",
            "Lokasi tersimpan (`localStorage` kunci `quran-web:location`) — hanya diisi saat kamu memilih kota manual atau memakai GPS. Untuk kota manual: koordinat (lintang/bujur), nama kota, negara, kode negara, dan sumber “manual”. Untuk GPS: koordinat, nama tempat/kota/daerah, negara, kode negara, dan sumber “gps” bila nama didapat dari BigDataCloud. Lokasi dari IP dan lokasi default Jakarta tidak pernah disimpan. Hapus lewat “Ganti lokasi”, lalu “Hapus pilihan kota”, atau dengan menghapus data situs.",
            "Cache service worker (Cache Storage, nama cache shell saat ini `quran-app-v9`) — salinan halaman dan aset aplikasi yang pernah kamu buka agar aplikasi tetap bisa dibuka saat offline. Data QuranEnc diambil lewat server, jadi cache browser ini hanya berisi halaman dan aset dari situs ini. Terhapus saat kamu menghapus data situs atau melepas service worker.",
            "Paket offline (Cache Storage, nama cache `quran-pack-<paket>-<versi>`, contoh `quran-pack-base-1.2.5`, plus cache sementara `quran-pack-<paket>-staging-<versi>` saat unduhan berlangsung) — paket opsional yang kamu unduh sendiri di Pengaturan aplikasi terpasang (hanya diambil saat kamu menekan tombol unduh; tidak ada unduhan otomatis). Paket dasar berisi semua halaman, file aplikasi (JS/CSS) dan font, data tajwid, serta teks Al-Qur'an dan terjemahan yang aktif, sebagai JSON dan salinan halaman; paket opsional berisi teks Al-Qur'an dan terjemahan lain. Halaman surat dan juz lalu dirender di perangkatmu dari JSON tersimpan ini, termasuk surat yang belum pernah kamu buka. Saat kamu mengunduh versi baru satu paket, cache lama paket itu baru dihapus setelah unduhan baru lengkap; pembaruan aplikasi atau service worker tidak pernah menghapus cache paket. Hapus paket lewat tombol Hapus di Pengaturan, atau hapus semuanya dengan menghapus data situs. Saat unduhan dimulai, aplikasi juga meminta penyimpanan persisten (`navigator.storage.persist()`) agar browser tidak mudah menghapus paket ini otomatis; keputusan pemberian ada pada browser. Setiap paket data membawa hash isinya sebagai versi, sehingga hanya paket yang berubah isinya yang ditandai usang.",
            "Catatan paket offline (`localStorage` kunci `quran-web:offline-packs`, plus `quran-web:offline-manifest` untuk daftar paket terakhir) — paket mana yang terpasang di perangkat ini, versi, ukuran, dan waktu unduhnya, serta teks/terjemahan yang terbundel di paket dasar. Tanpa data pribadi. Tetap tersimpan sampai kamu menghapus paket atau menghapus data situs.",
            "File cadangan `.ldquran` — hanya dibuat saat kamu menekan tombol ekspor. Isinya semua pengaturan (termasuk pilihan teks Al-Qur'an, tab baca, dan pengaturan tajwid), bookmark, terakhir dibaca, dan lokasi tersimpan (kota pilihan atau hasil GPS). File diunduh ke tempat yang kamu pilih di perangkatmu (contoh nama: `quran-web-backup-YYYY-MM-DD.ldquran`) dan tidak diunggah ke server kami. Saat diimpor, aplikasi membaca file itu di browser lalu mengganti semua pengaturan, bookmark, terakhir dibaca, dan lokasi tersimpan di perangkat ini.",
          ],
        },
        {
          heading: "2. Lokasi, GPS, IP, pencarian kota, BigDataCloud, dan kompas",
          paragraphs: [
            "Halaman /shalat memakai lokasi untuk menghitung jadwal shalat dan arah kiblat. Sumbernya dicoba dengan urutan: lokasi tersimpan (kota pilihan atau GPS), GPS, perkiraan dari alamat IP, lalu Jakarta sebagai default. Perhitungan jadwal dan kiblat dilakukan di perangkatmu dan tidak dikirim ke server.",
            "GPS: browser baru dimintai lokasimu setelah kamu menekan “Pakai GPS”, lalu browser meminta izin. Permintaan ini memakai presisi tinggi, batas waktu 10 detik, dan tidak memakai posisi lama yang tersimpan di cache browser. Koordinat langsung disimpan di perangkatmu dan dipakai menghitung jadwal shalat serta arah kiblat. Untuk menampilkan nama tempat, koordinat dan kode bahasa (sesuai bahasa aplikasi) dikirim langsung dari browser ke layanan reverse geocode BigDataCloud (`api.bigdatacloud.net/data/reverse-geocode-client`), dengan batas waktu 8 detik dan tanpa cache browser. Seperti permintaan internet biasa, BigDataCloud juga menerima alamat IP dan header permintaan standar. Nama tempat, kota, daerah, negara, dan kode negara yang berhasil didapat lalu disimpan di perangkatmu. Pencarian nama ini hanya dilakukan untuk koordinat GPS yang baru didapat, tidak di server, dan tidak untuk lokasi tersimpan. Jika gagal atau waktu habis, halaman menampilkan “Lokasiku” beserta koordinat, dan jadwal serta kiblat tetap berjalan. Jika izin ditolak, waktu habis, atau GPS gagal, aplikasi memakai sumber lokasi sebelumnya (kota tersimpan, perkiraan IP, atau default).",
            "Perkiraan dari IP: saat /shalat dibuka, server membaca header geolokasi yang mungkin disediakan penyedia hosting: `x-vercel-ip-latitude`, `x-vercel-ip-longitude`, `x-vercel-ip-city`, `x-vercel-ip-country`, atau padanan Cloudflare `cf-iplatitude`, `cf-iplongitude`, `cf-ipcity`, `cf-ipcountry`. Header ini hanya dipakai untuk menebak lokasi pada permintaan itu. Aplikasi tidak menyimpannya ke database, localStorage, atau log aplikasi. Tidak ada layanan pencarian IP pihak ketiga. Di localhost atau jika header tidak tersedia, dipakai default Jakarta. Alamat IP tetap diproses oleh penyedia hosting sebagai bagian dari layanan (lihat bagian 5).",
            "Pencarian kota: dialog “Ganti lokasi” mengirim teks pencarianmu, batas hasil (5), kode bahasa, dan format JSON ke Open-Meteo Geocoding API (`geocoding-api.open-meteo.com/v1/search`) langsung dari browser, hanya saat kamu menekan Cari atau Enter. Open-Meteo juga menerima alamat IP dan header permintaan standar. Mengklik hasil akan memperbarui jadwal shalat, kiblat, dan zona waktu, lalu menyimpan kota itu di perangkatmu. Open-Meteo memproses permintaan sesuai ketentuan dan kebijakan privasinya sendiri.",
            "Jika GPS dan IP tidak tersedia, jadwal shalat Jakarta ditampilkan dengan label “Default”.",
            "Kompas kiblat: setelah kamu menekan tombol kompas (dan memberi izin bila browser memintanya), aplikasi membaca sensor arah perangkat (orientasi perangkat) hanya di perangkatmu untuk memutar tampilan kompas. Data sensor tidak pernah disimpan atau dikirim ke mana pun.",
          ],
        },
        {
          heading: "3. Sumber teks Al-Qur'an, QuranEnc, dan koreksi",
          paragraphs: [
            "Teks Al-Qur'an edisi Utsmani Madinah, Standar Indonesia (MSI), dan IndoPak beserta fontnya sudah dibundel di aplikasi dan disajikan oleh server aplikasi ini; membacanya tidak menghubungi penyedia teks luar. Terjemahan, catatan kaki, nama surat, dan Ayat Hari Ini diambil oleh server aplikasi ini dari API QuranEnc di quranenc.com (didokumentasikan lewat dev.islamiccontent.org). Browser-mu tidak menghubungi quranenc.com secara langsung; yang menghubungi adalah server aplikasi, jadi alamat IP yang diterima QuranEnc adalah alamat IP server, bukan alamat IP-mu. Seperti permintaan web biasa, QuranEnc tetap menerima alamat IP server dan header permintaan standar. Respons QuranEnc disimpan sementara di cache server (Cloudflare KV lewat OpenNext, binding `NEXT_INC_CACHE_KV`), diperbarui sekitar tiap 7 hari dan disimpan paling lama 30 hari. Cache ini hanya berisi teks Al-Qur'an dan terjemahan publik, bukan data pribadi.",
            "Form “Usulkan koreksi ayat/terjemahan” mengirim catatan koreksi ayat atau terjemahan (wajib, maksimal 2000 karakter), usulan teks atau terjemahan (opsional, maksimal 2000 karakter), nama (opsional, maksimal 100 karakter), email (opsional, maksimal 200 karakter, divalidasi formatnya), nomor surat, nomor ayat, dan kunci terjemahan lewat server action aplikasi ini ke QuranEnc sebagai pihak ketiga (bukan pengembang aplikasi) (`POST https://quranenc.com/api/v1/translations/note`), ditambah label sumber tetap `quran-web-app (Lucid Dreamworks Dev)`. Data dikirim hanya saat kamu menekan tombol kirim. Server aplikasi tidak menyimpan isi form ini; isinya diteruskan ke QuranEnc yang memprosesnya sesuai kebijakannya sendiri.",
          ],
        },
        {
          heading: "4. Form saran, email, dan laporan warna tajwid",
          paragraphs: [
            "Form saran di halaman Tentang hanya menyusun tautan `mailto:` ke novalsofyan.business@gmail.com berisi nama (bila diisi), pesan, dan alamat halaman yang sedang dibuka; tombol kirim akan membuka aplikasi emailmu. Tidak ada yang dikirim ke server kami atau ke siapa pun sebelum kamu menekan kirim di aplikasi email. Setelah itu, isi email diproses oleh penyedia emailmu dan penyedia email pengembang. Tautan luar (seperti GitHub Code, open-meteo.com, bigdatacloud.com, dan dev.islamiccontent.org) hanya membuka situs tersebut saat kamu mengkliknya.",
            "Tombol salin dan bagikan ayat hanya memakai clipboard atau menu bagikan bawaan browser/perangkatmu. Teks ayat tidak dikirim ke server kami.",
            "Tombol “Laporkan warna salah ke pengembang” (di bawah ayat dan di panel warna tajwid) hanya menyusun tautan `mailto:` ke novalsofyan.business@gmail.com berisi surah, ayat, dan nama hukum tajwid pada ayat itu; tidak ada yang dikirim sebelum kamu menekan kirim di aplikasi email. Laporan ini dikirim ke pengembang aplikasi, bukan ke QuranEnc.",
          ],
        },
        {
          heading: "5. Hosting dan data teknis",
          paragraphs: [
            "Situs ini berjalan di dua platform hosting: Vercel dan Cloudflare Workers. Masing-masing penyedia hosting dapat memproses alamat IP, metadata permintaan (seperti waktu, alamat halaman, browser/user-agent, dan cookie yang dikirim), serta log operasional untuk menyajikan dan mengamankan situs, sesuai kebijakan privasinya masing-masing (Vercel: vercel.com/legal/privacy-policy; Cloudflare: cloudflare.com/policies/privacy). Kode aplikasi tidak memakai analitik, iklan, atau pelacak pihak ketiga.",
            "Header geolokasi IP dari penyedia hosting hanya dibaca saat /shalat dibuka (lihat bagian 2) dan tidak disimpan oleh aplikasi. Cache server untuk data QuranEnc disimpan di Cloudflare KV (binding `NEXT_INC_CACHE_KV`) dan hanya berisi respons API publik QuranEnc (teks Al-Qur'an dan terjemahan), tanpa data pribadi.",
            "Tidak ada akun atau login, dan aplikasi tidak menyimpan data pribadi di database server.",
          ],
        },
        {
          heading: "6. Pilihan dan penghapusan",
          paragraphs: [
            "Ubah bahasa, terjemahan, teks Al-Qur'an, ukuran teks, tema, dan tajwid warna di halaman Pengaturan, serta tab baca (Surah/Juz) di halaman Baca Qur'an; semuanya hanya tersimpan di perangkatmu.",
            "Hapus bookmark di halaman Bookmark. Hapus terakhir dibaca lewat tombol hapus di kartu Terakhir Dibaca. Hapus lokasi tersimpan lewat “Ganti lokasi”, lalu “Hapus pilihan kota”.",
            "Hapus semua data lokal (localStorage, cookie, dan Cache Storage) lewat pengaturan data situs di browser. Kamu juga bisa melepas service worker di sana.",
            "Hapus paket offline satu per satu lewat tombol Hapus di Pengaturan (aplikasi terpasang), atau semuanya dengan menghapus data situs.",
            "Cabut izin lokasi atau sensor gerakan/arah di pengaturan browser atau perangkat.",
            "Hapus sendiri file cadangan `.ldquran` yang sudah diekspor dari perangkatmu.",
            "Data yang sudah terkirim ke QuranEnc (koreksi ayat), Open-Meteo (teks pencarian kota), atau BigDataCloud (koordinat GPS) tidak bisa dihapus dari perangkatmu; hubungi layanan tersebut atau email pengembang bila perlu.",
            "Aplikasi tidak menjual data dan tidak memakai analitik atau pelacak iklan.",
          ],
        },
        {
          heading: "7. Perubahan kebijakan ini",
          paragraphs: [
            "Jika cara aplikasi menangani data berubah, halaman ini akan diperbarui dengan tanggal berlaku yang baru.",
          ],
        },
      ],
      contactHeading: "Kontak",
      contactBody:
        "Pertanyaan tentang kebijakan ini atau datamu: novalsofyan.business@gmail.com.",
    },
    terms: {
      eyebrow: "Ketentuan",
      title: "Ketentuan Layanan",
      effectiveDate: "Tanggal berlaku: 31 Desember 2026",
      intro: [
        "Dengan memakai Qur'an Web, kamu setuju dengan Ketentuan ini. Jika tidak setuju, jangan gunakan aplikasi.",
      ],
      sections: [
        {
          heading: "1. Layanan",
          paragraphs: [
            "Qur'an Web adalah aplikasi web gratis untuk membaca Al-Qur'an serta melihat jadwal shalat dan arah kiblat. Jadwal shalat dihitung di perangkatmu memakai library adhan berdasarkan koordinat dan metode perhitungan yang kamu pilih. Hasilnya bisa berbeda dari jadwal masjid atau lembaga agama setempat. Gunakan sebagai panduan, bukan pengganti panduan setempat.",
            "Arah kiblat dihitung dari Ka'bah di Makkah. Fitur kompas bergantung pada sensor dan kalibrasi perangkatmu. Kompas perangkat memakai utara magnetik, sedangkan arah kiblat dihitung dari utara sejati; selisihnya berbeda per daerah dan kompas bisa tidak akurat.",
          ],
        },
        {
          heading: "2. Lokasi dan layanan pihak ketiga",
          paragraphs: [
            "Paket offline adalah unduhan opsional yang kamu mulai sendiri di Pengaturan aplikasi terpasang. Paket hanya tersimpan di perangkatmu; ruang penyimpanan yang dipakai adalah tanggung jawabmu dan paket bisa dihapus kapan saja di Pengaturan. Konten yang diunduh tetap tunduk pada bagian 2–3, dan paket mungkin perlu diunduh ulang setelah pembaruan aplikasi atau setelah kamu menghapus data situs.",
            "Fitur lokasi memakai header geolokasi IP dari hosting, GPS browser, Open-Meteo Geocoding API (open-meteo.com) untuk pencarian kota, dan layanan reverse geocode BigDataCloud (bigdatacloud.net) untuk nama tempat GPS. Open-Meteo dan BigDataCloud memproses permintaan sesuai ketentuan dan kebijakan privasinya masing-masing. Terjemahan berasal dari API QuranEnc; teks Al-Qur'an dibundel dari sumber resminya (Utsmani Madinah/KFGQPC, Kemenag/LPMQ untuk MSI, QUL/Quran.com untuk IndoPak). Situs di-hosting di Vercel dan Cloudflare Workers. Lihat Kebijakan Privasi untuk rincian data yang diproses.",
          ],
        },
        {
          heading: "3. Konten dan hak kekayaan intelektual",
          paragraphs: [
            "Teks Al-Qur'an, font, data warna tajwid, dan terjemahan milik penyedia masing-masing (termasuk QuranEnc, King Fahd Glorious Qur'an Printing Complex, Kemenag/LPMQ, QUL/Quran.com, QuranWBW, quran-ws/quran-tajweed dengan lisensi CC BY 4.0, dan penerbit terjemahan). Kode sumber aplikasi dipublikasikan di GitHub sesuai lisensi repositorinya. Kamu tidak boleh mengklaim kepemilikan konten pihak ketiga.",
          ],
        },
        {
          heading: "4. Tanpa jaminan",
          paragraphs: [
            "Aplikasi disediakan “sebagaimana adanya” dan “sebagaimana tersedia”. Kami tidak menjamin jadwal shalat, arah kiblat, terjemahan, atau layanan itu sendiri bebas kesalahan atau selalu tersedia.",
          ],
        },
        {
          heading: "5. Batasan tanggung jawab",
          paragraphs: [
            "Sejauh diizinkan hukum yang berlaku, pengembang tidak bertanggung jawab atas kerugian yang timbul dari penggunaan atau ketidakmampuan memakai aplikasi, termasuk ketergantungan pada hasil jadwal shalat atau arah kiblat.",
          ],
        },
        {
          heading: "6. Perubahan",
          paragraphs: [
            "Ketentuan ini dapat diperbarui. Versi terbaru ditampilkan di halaman ini dengan tanggal berlaku yang baru.",
          ],
        },
      ],
      contactHeading: "Kontak",
      contactBody:
        "Pertanyaan tentang Ketentuan ini: novalsofyan.business@gmail.com.",
    },
  },
  ja: {
    privacy: {
      eyebrow: "プライバシー",
      title: "プライバシーポリシー",
      effectiveDate: "施行日: 2026年12月31日",
      intro: [
        "このプライバシーポリシーは、Qur'an Web アプリがどのようなデータを、どのような目的で処理し、どこに保存し、いつまで保持し、誰に送信し、どう削除できるかを説明します。アカウント、広告、解析ツール、トラッカーはありません。一部のデータはこの端末のブラウザ内に残り、一部は必要な機能を使ったときだけ他のサービスに送信されます（都市検索、GPS、節の修正の送信、タジュウィードの色の報告など）。一切のデータを処理しないとは主張しません。",
      ],
      sections: [
        {
          heading: "1. 端末に保存されるデータ",
          paragraphs: [
            "下記の Cookie を除き、この一覧のデータはこの端末のブラウザ内に残り、当方のサーバーには送信されません。ブラウザ設定でサイトデータを消去すると削除できます。",
          ],
          bullets: [
            "アプリ設定（`localStorage` キー `quran-web:settings`）— アプリの言語、テーマの選択（端末に合わせる・ライト・ダーク）、ウェブサイトの文字サイズ、クルアーン本文の文字サイズ、翻訳の選択、クルアーン本文の選択、ブックマークのグループ順、読むタブ（スーラ／ジュズ）、タジュウィードの色付け設定（ALPHA の警告に同意したかどうかを含む）。変更するかサイトデータを消去するまで保持されます。",
            "Cookie `quran-locale`、`quran-translation`、`quran-text`、`quran-tajwid`、`quran-read-mode` — 言語、翻訳の選択、クルアーン本文の選択、タジュウィードの色付けの状態（トグルがオンで ALPHA の警告に同意したときだけ有効）、選んだ読むタブ（スーラ／ジュズ）。サーバーで描画するページを正しい言語と設定で表示するために使います。この Cookie はページを開くたびに当方のサーバーへ送信されます（内容は `id`、`indonesian_affairs`、`uthmani`、`1` などの短いコードのみ）。有効期限は1年で、ブラウザ設定から削除できます。",
            "節のブックマーク（`localStorage` キー `quran-web:bookmarks`）— スーラ番号、スーラのラテン名、節番号、最大180文字の翻訳抜粋、ブックマークを作成した時刻。ブックマークを外すかサイトデータを消去するまで保持されます。",
            "最後に読んだ箇所（`localStorage` キー `quran-web:last-read`）— スーラ番号、スーラのラテン名、節番号、保存時刻。「最後に読んだ箇所に保存」ボタンを押したときだけ保存され、自動保存はしません。削除する（「最後に読んだ箇所」カードの削除ボタン）かサイトデータを消去するまで保持されます。",
            "保存した場所（`localStorage` キー `quran-web:location`）— 都市を手動で選んだとき、または GPS を使ったときだけ保存されます。手動の都市の場合: 座標（緯度・経度）、都市名、国、国コード、取得元「manual」。GPS の場合: 座標、地名・都市・地域名、国、国コード、BigDataCloud から取得できた場合は取得元「gps」。IP からの推定とデフォルトのジャカルタの位置は保存されません。「場所を変更」から「都市の選択を削除」を選ぶか、サイトデータを消去してください。",
            "サービスワーカーのキャッシュ（Cache Storage、現在のシェルキャッシュ名 `quran-app-v9`）— オフラインでもアプリを開けるように、閲覧したページとアプリの資産のコピーを保存します。QuranEnc のデータはサーバー経由で取得するため、このブラウザキャッシュにはこのサイトのページと資産のみが入ります。サイトデータの消去またはサービスワーカーの解除で削除されます。",
            "オフラインパッケージ（Cache Storage、キャッシュ名 `quran-pack-<パッケージ>-<バージョン>`、例: `quran-pack-base-1.2.5`、ダウンロード中の一時キャッシュ `quran-pack-<パッケージ>-staging-<バージョン>` を含む）— インストール済みアプリの設定でご自身がダウンロードする任意のパッケージです（ダウンロードボタンで取得されるときだけ取得され、自動でダウンロードされることはありません）。基本パッケージには全ページ、アプリのファイル（JS/CSS）とフォント、タジュウィードのデータ、アクティブなクルアーン本文と翻訳が JSON とページのコピーとして含まれ、任意パッケージには他のクルアーン本文と翻訳が含まれます。スーラとジュズのページは、その後、開いたことのないスーラも含め、この保存された JSON から端末上で描画されます。パッケージの新しいバージョンをダウンロードしても、古いキャッシュは新しいダウンロードが完了してからだけ削除されます。アプリやサービスワーカーの更新でパッケージキャッシュが削除されることはありません。パッケージは設定の削除ボタンで削除するか、サイトデータを消去してすべて削除できます。ダウンロードが始まると、アプリは永続ストレージも要求します（`navigator.storage.persist()`）。これによりブラウザがパッケージを自動で削除しにくくなりますが、許可はブラウザが判断します。各データパッケージは内容のハッシュをバージョンとして持ち、内容が変わったパッケージだけが更新対象として表示されます。",
            "オフラインパッケージの記録（`localStorage` キー `quran-web:offline-packs`、および最後のパッケージ一覧用の `quran-web:offline-manifest`）— この端末にインストールされているパッケージ、そのバージョン、サイズ、ダウンロード時刻、基本パッケージに含まれる本文／翻訳。個人データはありません。パッケージを削除するかサイトデータを消去するまで保持されます。",
            "バックアップファイル `.ldquran` — エクスポートボタンを押したときだけ作成されます。内容はすべての設定（クルアーン本文の選択、読むタブ、タジュウィード設定を含む）、ブックマーク、最後に読んだ箇所、保存した場所（選択した都市または GPS の結果）です。ファイルは端末内の選択した場所にダウンロードされ（ファイル名の例: `quran-web-backup-YYYY-MM-DD.ldquran`）、当方のサーバーにはアップロードされません。インポートすると、アプリはブラウザ内でファイルを読み込み、この端末のすべての設定・ブックマーク・最後に読んだ箇所・保存した場所を置き換えます。",
          ],
        },
        {
          heading: "2. 位置情報、GPS、IP、都市検索、BigDataCloud、コンパス",
          paragraphs: [
            "/shalat ページは、礼拝時刻とキブラの方向を計算するために位置情報を使います。使用する順番は、保存した場所（選んだ都市または GPS）、GPS、IP アドレスからの推定、デフォルトのジャカルタです。礼拝時刻とキブラの計算は端末上で行われ、サーバーには送信されません。",
            "GPS: 「GPS を使う」を押したときだけブラウザに位置情報を要求し、ブラウザが許可を確認します。高精度を指定し、タイムアウトは10秒で、ブラウザにキャッシュされた古い位置は使いません。座標はすぐ端末に保存され、礼拝時刻とキブラの方向の計算に使われます。地名を表示するため、座標と言語コード（アプリの言語に合わせる）をブラウザから BigDataCloud の逆ジオコーディングサービス（`api.bigdatacloud.net/data/reverse-geocode-client`）へ直接送信します。タイムアウトは8秒で、ブラウザキャッシュは使いません。通常のインターネット通信と同様、BigDataCloud は IP アドレスと標準的なリクエストヘッダーも受け取ります。取得した地名、都市、地域、国、国コードは端末に保存されます。この地名検索は新たに取得した GPS 座標に対してのみ行われ、サーバーや保存済みの座標では行いません。検索が失敗またはタイムアウトした場合は「現在地」と座標を表示し、礼拝時刻とキブラはそのまま動作します。許可が拒否された場合、タイムアウト、または GPS が失敗した場合は、前の位置情報ソース（保存した都市、IP 推定、デフォルト）に戻ります。",
            "IP 推定: 「/shalat」を開くと、サーバーはホスティング事業者が付与する位置情報用リクエストヘッダー（`x-vercel-ip-latitude`、`x-vercel-ip-longitude`、`x-vercel-ip-city`、`x-vercel-ip-country`、または Cloudflare の `cf-iplatitude`、`cf-iplongitude`、`cf-ipcity`、`cf-ipcountry`）を読み取ります。このヘッダーはそのリクエストの位置推定にのみ使われ、アプリはデータベース、localStorage、アプリのログには保存しません。第三者の IP 検索サービスは使いません。localhost やヘッダーがない場合はデフォルトのジャカルタを使います。IP アドレス自体は、サービス提供の一部としてホスティング事業者によって処理されます（第5項参照）。",
            "都市検索: 「場所を変更」ダイアログは、検索ボタンを押したときまたは Enter を押したときだけ、検索文字列、結果数の上限（5）、言語コード、JSON 形式をブラウザから Open-Meteo Geocoding API（`geocoding-api.open-meteo.com/v1/search`）へ直接送信します。Open-Meteo は IP アドレスと標準的なリクエストヘッダーも受け取ります。結果をクリックすると礼拝時刻、キブラ、タイムゾーンが更新され、その都市が端末に保存されます。Open-Meteo は独自の利用規約とプライバシーポリシーに従ってリクエストを処理します。",
            "GPS と IP が使えない場合は、ジャカルタの礼拝時刻を「デフォルト」の表示で表示します。",
            "キブラコンパス: コンパスのボタンを押した後（ブラウザが必要とする場合は許可を与えた後）、アプリは端末の向きセンサー（device orientation）を端末上でのみ読み取り、コンパスの表示を回転させるために使います。センサーデータは保存も送信もされません。",
          ],
        },
        {
          heading: "3. クルアーン本文の出典、QuranEnc、修正",
          paragraphs: [
            "クルアーン本文（ウスマーニー・マディーナ版、インドネシア標準（MSI）版、インドパーク版）とそれぞれのフォントはアプリに同梱され、このアプリのサーバーから配信されます。本文を読むだけで外部の本文提供者へ接続することはありません。翻訳、脚注、スーラ名、今日の節は、このアプリのサーバーが quranenc.com の QuranEnc API（dev.islamiccontent.org で文書化）から取得します。あなたのブラウザは quranenc.com に直接接続せず、サーバーが接続するため、QuranEnc が受け取る IP アドレスはサーバーのもので、あなたの IP アドレスではありません。通常のウェブリクエストと同様、QuranEnc はサーバーの IP アドレスと標準的なリクエストヘッダーを受け取ります。QuranEnc のレスポンスはサーバー側のキャッシュ（OpenNext 経由の Cloudflare KV、バインディング `NEXT_INC_CACHE_KV`）に一時保存され、約7日ごとに更新され、最大30日間保持されます。このキャッシュには公開のクルアーン本文と翻訳のみが含まれ、個人データは含まれません。",
            "「節・翻訳の修正を提案」フォームは、節または翻訳の修正メモ（必須、最大2000文字）、修正後の本文または翻訳（任意、最大2000文字）、名前（任意、最大100文字）、メール（任意、最大200文字、形式を検証）、スーラ番号、節番号、翻訳キーを、このアプリのサーバーアクションを通じて、第三者である QuranEnc（アプリ開発者ではありません）（`POST https://quranenc.com/api/v1/translations/note`）へ送信し、固定の送信元ラベル `quran-web-app (Lucid Dreamworks Dev)` も付けます。データは送信ボタンを押したときだけ送られます。アプリのサーバーはフォームの内容を保存せず、QuranEnc へ転送します。QuranEnc は独自のポリシーに従ってそのデータを処理します。",
          ],
        },
        {
          heading: "4. ご意見フォーム、メール、タジュウィードの色の報告",
          paragraphs: [
            "概要ページのご意見フォームは、入力した名前（ある場合）、メッセージ、現在のページのアドレスを含む `mailto:` リンクを novalsofyan.business@gmail.com 宛てに作成し、送信ボタンを押すとメールアプリを開きます。メールアプリで送信ボタンを押すまで、当方のサーバーにも誰にも何も送信されません。その後、メールの内容はあなたのメール事業者と開発者のメール事業者により処理されます。外部リンク（GitHub Code、open-meteo.com、bigdatacloud.com、dev.islamiccontent.org など）は、クリックしたときにだけそのサイトへ移動します。",
            "各節のコピーと共有ボタンは、ブラウザまたは端末のクリップボードや共有メニューを使うだけです。節の本文が当方のサーバーへ送信されることはありません。",
            "「タジュウィードの色の誤りを開発者に報告」ボタン（節の下とタジュウィードの色のパネル内）は、スーラ、節、その節のタジュウィード規則名を含む `mailto:` リンクを novalsofyan.business@gmail.com 宛てに作成するだけです。メールアプリで送信を押すまでは何も送信されません。この報告はアプリ開発者へ送られ、QuranEnc には送信されません。",
          ],
        },
        {
          heading: "5. ホスティングと技術データ",
          paragraphs: [
            "このサイトは Vercel と Cloudflare Workers の2つのホスティング平台上で動作します。各ホスティング事業者は、サイトの配信と保護のため、IP アドレス、リクエストのメタデータ（時刻、ページの URL、ブラウザ/ユーザーエージェント、送信された Cookie など）、運用ログを独自のプライバシーポリシーに従って処理する場合があります（Vercel: vercel.com/legal/privacy-policy、Cloudflare: cloudflare.com/policies/privacy）。アプリのコードは第三者の解析ツール、広告、トラッカーを使いません。",
            "ホスティング事業者の IP 位置情報ヘッダーは「/shalat」を開いたときだけ読み取られ（第2項参照）、アプリは保存しません。QuranEnc データのサーバー側キャッシュは Cloudflare KV（バインディング `NEXT_INC_CACHE_KV`）に保存され、公開の QuranEnc API レスポンス（クルアーン本文と翻訳）のみを含み、個人データはありません。",
            "アカウントやログインはなく、アプリが個人データをサーバーのデータベースに保存することはありません。",
          ],
        },
        {
          heading: "6. 選択と削除",
          paragraphs: [
            "言語、翻訳、クルアーン本文、文字サイズ、テーマ、タジュウィードの色付けは設定ページで、読むタブ（スーラ／ジュズ）は「クルアーンを読む」ページで変更できます。いずれも端末にのみ保存されます。",
            "ブックマークはブックマークページで削除できます。最後に読んだ箇所は「最後に読んだ箇所」カードの削除ボタンで削除できます。保存した場所は「場所を変更」から「都市の選択を削除」で削除できます。",
            "すべてのローカルデータ（localStorage、Cookie、Cache Storage）はブラウザのサイトデータ設定から消去できます。サービスワーカーもそこで解除できます。",
            "オフラインパッケージは設定（インストール済みアプリ）の削除ボタンで個別に削除するか、サイトデータを消去してすべて削除できます。",
            "位置情報やモーション/向きセンサーの許可は、ブラウザまたは端末の設定で取り消せます。",
            "エクスポートした `.ldquran` バックアップファイルは、端末からご自身で削除してください。",
            "QuranEnc（節の修正）、Open-Meteo（都市検索の文字列）、BigDataCloud（GPS 座標）へ既に送信されたデータは、端末からは削除できません。必要に応じて各サービスまたは開発者のメールまでご連絡ください。",
            "アプリはデータを販売せず、解析ツールや広告トラッカーも使いません。",
          ],
        },
        {
          heading: "7. 本ポリシーの変更",
          paragraphs: [
            "アプリのデータ取扱いが変わった場合は、新しい施行日とともにこのページを更新します。",
          ],
        },
      ],
      contactHeading: "お問い合わせ",
      contactBody:
        "本ポリシーまたはデータについてのご質問: novalsofyan.business@gmail.com。",
    },
    terms: {
      eyebrow: "利用規約",
      title: "利用規約",
      effectiveDate: "施行日: 2026年12月31日",
      intro: [
        "Qur'an Web を利用すると、本規約に同意したものとみなされます。同意できない場合は利用しないでください。",
      ],
      sections: [
        {
          heading: "1. サービス",
          paragraphs: [
            "Qur'an Web は、クルアーンを読むための無料ウェブアプリで、礼拝時刻とキブラの方向も表示します。礼拝時刻は adhan ライブラリを使い、あなたの座標と選んだ計算方法に基づいて端末上で計算されます。結果は地元のモスクや宗教機関の時刻と異なる場合があります。地元の案内の代わりではなく、目安として使ってください。",
            "キブラの方位はメッカのカアバ神殿から計算されます。コンパス機能は端末のセンサーと調整に依存します。端末のコンパスは磁北を使い、キブラの方位は真北から計算されます。両者の差は地域により異なり、コンパスが正確でない場合があります。",
          ],
        },
        {
          heading: "2. 位置情報と第三者サービス",
          paragraphs: [
            "オフラインパッケージは、インストール済みアプリの設定でご自身が開始する任意のダウンロードです。端末にのみ保存され、使用するストレージ容量はあなたの責任であり、設定からいつでも削除できます。ダウンロードしたコンテンツも第2〜3項の適用を受け、アプリの更新後やサイトデータを消去した後は再ダウンロードが必要な場合があります。",
            "位置情報機能は、ホスティング事業者の IP 位置情報ヘッダー、ブラウザの GPS、都市検索の Open-Meteo Geocoding API（open-meteo.com）、GPS の地名用の BigDataCloud 逆ジオコーディングサービス（bigdatacloud.net）を使います。Open-Meteo と BigDataCloud は独自の利用規約とプライバシーポリシーに従ってリクエストを処理します。翻訳は QuranEnc API から取得し、クルアーン本文は各公式出典（ウスマーニー・マディーナ/KFGQPC、MSI は Kemenag/LPMQ、インドパークは QUL/Quran.com）から同梱しています。サイトは Vercel と Cloudflare Workers でホストされます。処理されるデータの詳細はプライバシーポリシーを参照してください。",
          ],
        },
        {
          heading: "3. コンテンツと知的財産権",
          paragraphs: [
            "クルアーン本文、フォント、タジュウィードの色データ、翻訳は各提供者（QuranEnc、King Fahd Glorious Qur'an Printing Complex、Kemenag/LPMQ、QUL/Quran.com、QuranWBW、CC BY 4.0 の quran-ws/quran-tajweed、翻訳の出版社を含む）に帰属します。アプリのソースコードはリポジトリのライセンスに従って GitHub で公開されています。第三者のコンテンツの所有権を主張してはいけません。",
          ],
        },
        {
          heading: "4. 無保証",
          paragraphs: [
            "アプリは「現状有姿」かつ「提供可能な範囲」で提供されます。礼拝時刻、キブラの方向、翻訳、またはサービス自体に誤りがないことや、常に利用可能であることは保証しません。",
          ],
        },
        {
          heading: "5. 責任の制限",
          paragraphs: [
            "適用法令が認める範囲で、開発者はアプリの利用または利用不能から生じる損害について責任を負いません。礼拝時刻やキブラの結果に依存したことによる損害も含みます。",
          ],
        },
        {
          heading: "6. 変更",
          paragraphs: [
            "本規約は更新される場合があります。更新版は新しい施行日とともにこのページに表示します。",
          ],
        },
      ],
      contactHeading: "お問い合わせ",
      contactBody:
        "本規約についてのご質問: novalsofyan.business@gmail.com。",
    },
  },
};
