// Isi halaman /privacy dan /terms dalam tiga bahasa (id/en/ja).
// Ditulis sesuai implementasi kode: cookie, localStorage, service worker,
// backup .ldquran, form koreksi QuranEnc, GPS, header IP hosting, Open-Meteo
// Geocoding, dan hosting Vercel + Cloudflare Workers.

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
      effectiveDate: "Effective date: 28 December 2026",
      intro: [
        "This Privacy Policy explains what data the Qur'an Web app processes, why, where it is stored, how long it is kept, to whom it is sent, and how you can delete it. The app has no accounts, ads, or analytics. Some data is stored on your device, and some is sent to third parties only when you use features that need them. We do not claim that no data is processed at all.",
      ],
      sections: [
        {
          heading: "1. Data stored on your device",
          paragraphs: [
            "The following data stays in your browser on this device and is not sent to our servers:",
          ],
          bullets: [
            "localStorage key `quran-web:settings` — app language, theme (follow device, light, or dark), website and Qur'an font sizes, and translation choice. Kept until you change or clear it.",
            "Cookies `quran-locale` and `quran-translation` — language and translation selected for server rendering. They expire after 1 year and can be deleted in your browser settings.",
            "localStorage key `quran-web:bookmarks` — bookmarked verses, a short translation snippet, and the save time. Kept until you remove the bookmark or clear site data.",
            "localStorage key `quran-web:last-read` — the surah and verse you save with the “Save last read” button, plus the time. Saved only when you press that button, never automatically. Kept until you clear it or clear site data.",
            "localStorage key `quran-web:location` — the city you chose manually (coordinates, city, country, country code) or the GPS location you saved with “Use GPS” (coordinates and, when available, place name and country code). IP and default locations are never stored. Delete it with “Change location” → “Remove city choice” or by clearing site data.",
            "Service worker cache (Cache Storage) — pages and assets you have visited, plus cached QuranEnc translation responses. Deleted when you clear site data or unregister the service worker.",
            "Backup file `.ldquran` — created only when you export it. It contains settings, bookmarks, and last read (not location). It is saved wherever you download it; importing it replaces local data on this device.",
          ],
        },
        {
          heading: "2. Location, GPS, IP, city search, and BigDataCloud",
          paragraphs: [
            "The /shalat page can use four location sources, in this order: your saved city choice, GPS, an estimate from IP, then Jakarta as default.",
            "GPS: requested only after you press “Use GPS”. The browser asks for permission, with a 10-second timeout. Coordinates are processed in your browser and saved on your device as the GPS location; prayer times and the qibla direction use them immediately. To show a place name, the coordinates are sent directly from your browser to the BigDataCloud reverse geocode service (api.bigdatacloud.net); BigDataCloud also receives your IP address as part of the request. The resolved name and country code are then saved on your device. The name lookup runs only for newly obtained GPS coordinates, never on the server and never for saved coordinates. If the name lookup fails or times out, the page shows “My location” with coordinates and prayer times and qibla keep working. If permission is denied, it times out, or GPS fails, the page falls back to the previous source.",
            "IP estimate: the hosting provider may add geolocation request headers (city, country, approximate coordinates). The app reads these headers on the server when /shalat is opened to estimate your location. The app does not store these headers or write coordinates or IP addresses to logs. No third-party IP lookup service is used. On localhost or when headers are missing, Jakarta default is used.",
            "City choice: the “Change location” dialog searches city names with the Open-Meteo Geocoding API (open-meteo.com) only when you press Search or Enter. Your search text is sent to Open-Meteo. Clicking a result updates the schedule, qibla, and time zone and saves that city on your device. Open-Meteo processes requests under its own terms and privacy policy.",
            "If GPS and IP are unavailable, prayer times for Jakarta are shown with the “Default” label.",
          ],
        },
        {
          heading: "3. QuranEnc and verse corrections",
          paragraphs: [
            "Qur'an text, translations, footnotes, and the verse of the day are fetched from the QuranEnc API at quranenc.com (documented through dev.islamiccontent.org). Like any web request, these requests send your IP address and standard request headers to QuranEnc.",
            "The “Suggest a correction” form sends your correction note, optional suggested translation, optional name, optional email, surah number, verse number, and translation key to QuranEnc through a server action on this app. Data is sent only when you submit the form. QuranEnc processes that data under its own policies.",
          ],
        },
        {
          heading: "4. Feedback form and email",
          paragraphs: [
            "The feedback button on the About page opens your email app with the address novalsofyan.business@gmail.com. Nothing is sent until you press send in your email app. The email content is then processed by your email provider and by the developer's email provider.",
          ],
        },
        {
          heading: "5. Hosting and technical data",
          paragraphs: [
            "This site is deployed on two platforms: Vercel and Cloudflare Workers. Each hosting provider may process your IP address, request metadata, and operational logs as part of delivering and securing the site, under its own privacy policy (Vercel: vercel.com/legal/privacy-policy; Cloudflare: cloudflare.com/policies/privacy).",
            "The IP-based location estimate on /shalat reads hosting geolocation request headers from these providers (for example x-vercel-ip-* or cf-ip*); the app does not store those headers. Server-side cache storage (such as Cloudflare KV) may keep cached public QuranEnc API responses (Qur'an text and translations); it does not store personal data.",
          ],
        },
        {
          heading: "6. Your choices and deletion",
          paragraphs: [
            "You can clear localStorage and cookies from your browser settings or site data settings. You can revoke location permission in your browser or device settings. You can remove your saved location (city or GPS result) in “Change location”. You can remove bookmarks and last read in the app or by clearing site data. Service worker caches are removed with site data or by unregistering the service worker.",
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
      effectiveDate: "Effective date: 28 December 2026",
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
            "Location features use the hosting provider's IP geolocation headers, browser GPS, the Open-Meteo Geocoding API (open-meteo.com) for city search, and the BigDataCloud reverse geocode service (bigdatacloud.net) for GPS place names. Open-Meteo and BigDataCloud process requests under their own terms and privacy policies. Qur'an text and translations come from the QuranEnc API. The site is hosted on Vercel and Cloudflare Workers. See the Privacy Policy for details on what is processed.",
          ],
        },
        {
          heading: "3. Content and intellectual property",
          paragraphs: [
            "Qur'an text, the Uthmani font, and translations belong to their respective providers (including QuranEnc, the King Fahd Glorious Qur'an Printing Complex, and translation publishers). The app's source code is published on GitHub under its repository license. You may not claim ownership of third-party content.",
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
      effectiveDate: "Tanggal berlaku: 28 Desember 2026",
      intro: [
        "Kebijakan Privasi ini menjelaskan data apa yang diproses aplikasi Qur'an Web, tujuannya, di mana disimpan, berapa lama, dikirim ke siapa, dan cara menghapusnya. Aplikasi ini tidak punya akun, iklan, atau analitik. Sebagian data tersimpan di perangkatmu, dan sebagian dikirim ke pihak ketiga hanya saat kamu memakai fitur yang membutuhkannya. Kami tidak mengklaim bahwa tidak ada data yang diproses sama sekali.",
      ],
      sections: [
        {
          heading: "1. Data yang tersimpan di perangkatmu",
          paragraphs: [
            "Data berikut tetap di browser pada perangkat ini dan tidak dikirim ke server kami:",
          ],
          bullets: [
            "localStorage `quran-web:settings` — bahasa aplikasi, tema (ikut perangkat, terang, atau gelap), ukuran font website dan ayat Qur'an, serta pilihan terjemahan. Tersimpan sampai kamu mengubah atau menghapusnya.",
            "Cookie `quran-locale` dan `quran-translation` — bahasa dan terjemahan yang dipilih untuk render di server. Masa berlaku 1 tahun dan bisa dihapus lewat pengaturan browser.",
            "localStorage `quran-web:bookmarks` — ayat yang di-bookmark, cuplikan terjemahan singkat, dan waktu simpan. Tersimpan sampai kamu menghapus bookmark atau data situs.",
            "localStorage `quran-web:last-read` — surat dan ayat yang kamu simpan lewat tombol “Simpan terakhir baca” beserta waktunya. Hanya disimpan saat tombol itu ditekan, tidak pernah otomatis. Tersimpan sampai kamu menghapusnya atau menghapus data situs.",
            "localStorage `quran-web:location` — kota yang kamu pilih manual (koordinat, kota, negara, kode negara) atau lokasi GPS yang kamu simpan lewat “Pakai GPS” (koordinat dan, bila tersedia, nama tempat serta kode negara). Lokasi IP dan default tidak pernah disimpan. Hapus lewat “Ganti lokasi” → “Hapus pilihan kota” atau dengan menghapus data situs.",
            "Cache service worker (Cache Storage) — halaman dan aset yang pernah dibuka, serta respons terjemahan QuranEnc yang di-cache. Terhapus saat kamu menghapus data situs atau melepas service worker.",
            "File cadangan `.ldquran` — dibuat hanya saat kamu mengekspornya. Isinya pengaturan, bookmark, dan terakhir dibaca (bukan lokasi). File tersimpan di tempat kamu mengunduhnya; impor akan mengganti data lokal di perangkat ini.",
          ],
        },
        {
          heading: "2. Lokasi, GPS, IP, pencarian kota, dan BigDataCloud",
          paragraphs: [
            "Halaman /shalat bisa memakai empat sumber lokasi dengan urutan: kota pilihan tersimpan, GPS, perkiraan dari IP, lalu Jakarta sebagai default.",
            "GPS: diminta hanya setelah kamu menekan “Pakai GPS”. Browser meminta izin, dengan batas waktu 10 detik. Koordinat diproses di browser kamu dan disimpan di perangkatmu sebagai lokasi GPS; jadwal shalat dan arah kiblat langsung memakainya. Untuk menampilkan nama tempat, koordinat dikirim langsung dari browser ke layanan reverse geocode BigDataCloud (api.bigdatacloud.net); BigDataCloud juga menerima alamat IP kamu sebagai bagian dari permintaan. Nama hasil dan kode negara kemudian disimpan di perangkatmu. Pencarian nama hanya berjalan untuk koordinat GPS yang baru didapat, tidak pernah di server dan tidak pernah untuk koordinat tersimpan. Jika pencarian nama gagal atau melebihi batas waktu, halaman menampilkan “Lokasiku” beserta koordinat dan jadwal serta kiblat tetap jalan. Jika izin ditolak, melebihi batas waktu, atau GPS gagal, halaman kembali ke sumber sebelumnya.",
            "Perkiraan dari IP: hosting bisa menambahkan header geolokasi pada permintaan (kota, negara, perkiraan koordinat). Aplikasi membaca header tersebut di server saat /shalat dibuka untuk memperkirakan lokasimu. Aplikasi tidak menyimpan header itu dan tidak menulis koordinat atau alamat IP ke log. Tidak ada layanan pencarian IP pihak ketiga. Di localhost atau saat header tidak tersedia, dipakai default Jakarta.",
            "Kota pilihan: dialog “Ganti lokasi” mencari nama kota memakai Open-Meteo Geocoding API (open-meteo.com) hanya saat kamu menekan Cari atau Enter. Teks pencarianmu dikirim ke Open-Meteo. Mengklik hasil akan memperbarui jadwal, kiblat, dan zona waktu serta menyimpan kota itu di perangkatmu. Open-Meteo memproses permintaan sesuai ketentuan dan kebijakan privasinya sendiri.",
            "Jika GPS dan IP tidak tersedia, jadwal shalat Jakarta ditampilkan dengan label “Default”.",
          ],
        },
        {
          heading: "3. QuranEnc dan koreksi ayat",
          paragraphs: [
            "Teks Al-Qur'an, terjemahan, catatan kaki, dan ayat hari ini diambil dari API QuranEnc di quranenc.com (didokumentasikan lewat dev.islamiccontent.org). Seperti permintaan web biasa, permintaan ini mengirim alamat IP dan header standar ke QuranEnc.",
            "Form “Usulkan koreksi” mengirim catatan koreksi, usulan terjemahan (opsional), nama (opsional), email (opsional), nomor surat, nomor ayat, dan kunci terjemahan ke QuranEnc lewat server action aplikasi ini. Data dikirim hanya saat kamu menekan kirim di form. QuranEnc memproses data itu sesuai kebijakannya sendiri.",
          ],
        },
        {
          heading: "4. Form saran dan email",
          paragraphs: [
            "Tombol saran di halaman Tentang membuka aplikasi email kamu dengan alamat novalsofyan.business@gmail.com. Tidak ada yang terkirim sebelum kamu menekan kirim di aplikasi email. Isi email kemudian diproses oleh penyedia emailmu dan penyedia email pengembang.",
          ],
        },
        {
          heading: "5. Hosting dan data teknis",
          paragraphs: [
            "Situs ini di-deploy di dua platform: Vercel dan Cloudflare Workers. Masing-masing penyedia hosting dapat memproses alamat IP, metadata permintaan, dan log operasional untuk menyajikan dan mengamankan situs sesuai kebijakan privasinya sendiri (Vercel: vercel.com/legal/privacy-policy; Cloudflare: cloudflare.com/policies/privacy).",
            "Perkiraan lokasi dari IP di /shalat membaca header geolokasi permintaan dari penyedia tersebut (misalnya x-vercel-ip-* atau cf-ip*); aplikasi tidak menyimpan header itu. Cache server (key-value, misalnya Cloudflare KV) dapat menyimpan respons API publik QuranEnc (teks dan terjemahan Al-Qur'an); cache ini tidak menyimpan data pribadi.",
          ],
        },
        {
          heading: "6. Pilihan dan penghapusan",
          paragraphs: [
            "Kamu bisa menghapus localStorage dan cookie lewat pengaturan browser atau pengaturan data situs. Kamu bisa mencabut izin lokasi di pengaturan browser atau perangkat. Kamu bisa menghapus lokasi tersimpan (kota atau hasil GPS) lewat “Ganti lokasi”. Kamu bisa menghapus bookmark dan terakhir dibaca di aplikasi atau dengan menghapus data situs. Cache service worker terhapus bersama data situs atau dengan melepas service worker.",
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
      effectiveDate: "Tanggal berlaku: 28 Desember 2026",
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
            "Fitur lokasi memakai header geolokasi IP dari hosting, GPS browser, Open-Meteo Geocoding API (open-meteo.com) untuk pencarian kota, dan layanan reverse geocode BigDataCloud (bigdatacloud.net) untuk nama tempat GPS. Open-Meteo dan BigDataCloud memproses permintaan sesuai ketentuan dan kebijakan privasinya masing-masing. Teks dan terjemahan Al-Qur'an berasal dari API QuranEnc. Situs di-hosting di Vercel dan Cloudflare Workers. Lihat Kebijakan Privasi untuk rincian data yang diproses.",
          ],
        },
        {
          heading: "3. Konten dan hak kekayaan intelektual",
          paragraphs: [
            "Teks Al-Qur'an, font Uthmani, dan terjemahan milik penyedia masing-masing (termasuk QuranEnc, King Fahd Glorious Qur'an Printing Complex, dan penerbit terjemahan). Kode sumber aplikasi dipublikasikan di GitHub sesuai lisensi repositorinya. Kamu tidak boleh mengklaim kepemilikan konten pihak ketiga.",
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
      effectiveDate: "施行日: 2026年12月28日",
      intro: [
        "このプライバシーポリシーは、Qur'an Web アプリがどのようなデータを、どのような目的で処理し、どこに保存し、いつまで保持し、誰に送信し、どう削除できるかを説明します。アカウント、広告、解析ツールはありません。一部のデータは端末に保存され、一部は必要な機能を使ったときだけ第三者に送信されます。一切のデータを処理しないとは主張しません。",
      ],
      sections: [
        {
          heading: "1. 端末に保存されるデータ",
          paragraphs: [
            "次のデータはこの端末のブラウザ内に残り、当方のサーバーには送信されません:",
          ],
          bullets: [
            "localStorage `quran-web:settings` — アプリの言語、テーマ（端末に合わせる・ライト・ダーク）、ウェブサイトとクルアーン本文の文字サイズ、翻訳の選択。変更または削除するまで保持されます。",
            "Cookie `quran-locale` と `quran-translation` — サーバー描画用に選んだ言語と翻訳。有効期限は1年で、ブラウザ設定から削除できます。",
            "localStorage `quran-web:bookmarks` — ブックマークした節、翻訳の短い抜粋、保存時刻。ブックマークを外すかサイトデータを消去するまで保持されます。",
            "localStorage `quran-web:last-read` — 「最後に読んだ箇所に保存」ボタンで保存したスーラと節、時刻。ボタンを押したときだけ保存され、自動保存はしません。削除するかサイトデータを消去するまで保持されます。",
            "localStorage `quran-web:location` — 手動で選んだ都市（座標、都市、国、国コード）または「GPS を使う」で保存した GPS の場所（座標と、取得できた場合は地名・国コード）。IP とデフォルトの場所は保存されません。「場所を変更」→「都市の選択を削除」またはサイトデータの消去で削除できます。",
            "サービスワーカーのキャッシュ（Cache Storage）— 閲覧したページと資産、およびキャッシュされた QuranEnc の翻訳レスポンス。サイトデータの消去またはサービスワーカーの解除で削除されます。",
            "バックアップファイル `.ldquran` — エクスポートしたときだけ作成されます。内容は設定、ブックマーク、最後に読んだ箇所で、場所は含みません。ダウンロード先に保存され、インポートするとこの端末のローカルデータが置き換わります。",
          ],
        },
        {
          heading: "2. 位置情報、GPS、IP、都市検索、BigDataCloud",
          paragraphs: [
            "/shalat ページは次の順で4つの位置情報ソースを使えます: 保存された都市の選択、GPS、IP からの推定、デフォルトのジャカルタ。",
            "GPS: 「GPS を使う」を押したときだけ要求します。ブラウザが許可を確認し、タイムアウトは10秒です。座標はブラウザ内で処理され、GPS の場所として端末に保存されます。礼拝時刻とキブラの方向はすぐにその座標を使います。地名を表示するため、座標はブラウザから BigDataCloud の逆ジオコーディングサービス（api.bigdatacloud.net）に直接送信されます。BigDataCloud はリクエストの一部として IP アドレスも受け取ります。取得した地名と国コードは端末に保存されます。地名の検索は新たに取得した GPS 座標に対してのみ行われ、サーバーや保存済みの座標では呼び出されません。地名の検索が失敗またはタイムアウトした場合は「現在地」と座標を表示し、礼拝時刻とキブラはそのまま動作します。許可が拒否された場合、タイムアウト、または GPS が失敗した場合は、前のソースに戻ります。",
            "IP 推定: ホスティング事業者がリクエストヘッダーに位置情報（都市、国、おおよその座標）を付与する場合があります。アプリは /shalat を開いたときにサーバー側でそのヘッダーを読み、位置を推定します。アプリはヘッダーを保存せず、座標や IP アドレスをログに書き込みません。第三者の IP 検索サービスは使いません。localhost やヘッダーがない場合はデフォルトのジャカルタを使います。",
            "都市の選択: 「場所を変更」ダイアログは、検索ボタンを押したときまたは Enter を押したときだけ Open-Meteo Geocoding API（open-meteo.com）で都市名を検索します。検索文字列は Open-Meteo に送信されます。結果をクリックすると礼拝時刻、キブラ、タイムゾーンが更新され、その都市が端末に保存されます。Open-Meteo は独自の利用規約とプライバシーポリシーに従ってリクエストを処理します。",
            "GPS と IP が使えない場合は、ジャカルタの礼拝時刻を「デフォルト」の表示で表示します。",
          ],
        },
        {
          heading: "3. QuranEnc と節の修正",
          paragraphs: [
            "クルアーン本文、翻訳、脚注、今日の節は quranenc.com の QuranEnc API（dev.islamiccontent.org で文書化）から取得します。通常のウェブリクエストと同じく、IP アドレスと標準のリクエストヘッダーが QuranEnc に送信されます。",
            "「修正を提案」フォームは、修正メモ、提案する翻訳（任意）、名前（任意）、メール（任意）、スーラ番号、節番号、翻訳キーを、このアプリのサーバーアクションを通じて QuranEnc に送信します。データはフォームを送信したときだけ送られます。QuranEnc は独自のポリシーに従ってそのデータを処理します。",
          ],
        },
        {
          heading: "4. ご意見フォームとメール",
          paragraphs: [
            "概要ページのご意見ボタンは、novalsofyan.business@gmail.com 宛てにメールアプリを開きます。メールアプリで送信ボタンを押すまで何も送信されません。その後、メールの内容はあなたのメール事業者と開発者のメール事業者により処理されます。",
          ],
        },
        {
          heading: "5. ホスティングと技術データ",
          paragraphs: [
            "このサイトは Vercel と Cloudflare Workers の2つのプラットフォームにデプロイされています。各ホスティング事業者は、サイトの配信と保護のため、IP アドレス、リクエストのメタデータ、運用ログを独自のプライバシーポリシーに従って処理する場合があります（Vercel: vercel.com/legal/privacy-policy、Cloudflare: cloudflare.com/policies/privacy）。",
            "/shalat の IP からの位置情報推定は、これらの事業者のジオロケーション用リクエストヘッダー（例: x-vercel-ip-*、cf-ip*）を読み取りますが、アプリはそのヘッダーを保存しません。サーバー側のキャッシュ（Cloudflare KV など）は公開の QuranEnc API レスポンス（クルアーン本文と翻訳）を保存する場合がありますが、個人データは保存しません。",
          ],
        },
        {
          heading: "6. 選択と削除",
          paragraphs: [
            "localStorage と Cookie はブラウザ設定またはサイトデータ設定から消去できます。位置情報の許可はブラウザまたは端末の設定で取り消せます。保存した場所（都市または GPS の結果）は「場所を変更」から削除できます。ブックマークと最後に読んだ箇所はアプリ内またはサイトデータの消去で削除できます。サービスワーカーのキャッシュはサイトデータの消去またはサービスワーカーの解除で削除されます。",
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
      effectiveDate: "施行日: 2026年12月28日",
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
            "位置情報機能は、ホスティング事業者の IP 位置情報ヘッダー、ブラウザの GPS、都市検索の Open-Meteo Geocoding API（open-meteo.com）、GPS の地名用の BigDataCloud 逆ジオコーディングサービス（bigdatacloud.net）を使います。Open-Meteo と BigDataCloud は独自の利用規約とプライバシーポリシーに従ってリクエストを処理します。クルアーン本文と翻訳は QuranEnc API から取得します。サイトは Vercel と Cloudflare Workers でホストされます。処理されるデータの詳細はプライバシーポリシーを参照してください。",
          ],
        },
        {
          heading: "3. コンテンツと知的財産権",
          paragraphs: [
            "クルアーン本文、ウスマーニー・フォント、翻訳は各提供者（QuranEnc、King Fahd Glorious Qur'an Printing Complex、翻訳の出版社を含む）に帰属します。アプリのソースコードはリポジトリのライセンスに従って GitHub で公開されています。第三者のコンテンツの所有権を主張してはいけません。",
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
