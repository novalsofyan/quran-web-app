// Log pembaruan kurasi dari riwayat Git proyek (main).
// Isinya hanya informasi yang berguna untuk PENGGUNA: fitur aplikasi,
// perubahan UI, perbaikan yang terasa, termasuk perubahan sumber API
// (mis. QuranEnc / Islamic Content). Perubahan developer/tooling internal
// (mis. upgrade Tailwind, refactor, dokumentasi internal) TIDAK dimasukkan.
// Bahasa harus SINGKAT dan tidak terlalu teknis (keputusan pemilik
// 2026-12-27) dan TIDAK menampilkan hash/tautan commit GitHub ke pengguna.
// Semua pembaruan pada tanggal yang sama digabung menjadi satu entri
// "Pembaruan besar" (keputusan pemilik 2026-12-27). Bukan daftar semua
// commit: hanya milestone penting yang dikelompokkan, urut terbaru dulu.
//
// Untuk menambah entri baru: tambahkan di AWAL array CHANGELOG.
// Maksimal 10 entri ditampilkan per halaman (lihat CHANGELOG_PAGE_SIZE).

import type { Locale } from "./i18n/dictionaries";

export type ChangelogTag =
  | "feature"
  | "fix"
  | "ui"
  | "api"
  | "docs"
  | "performance";

export interface ChangelogEntry {
  /** Identitas unik entri (dipakai sebagai key React). */
  id: string;
  /** Versi aplikasi yang dirilis pada entri ini, mis. "1.1". */
  version: string;
  /** Tanggal rilis/perubahan, format YYYY-MM-DD. */
  date: string;
  tag: ChangelogTag;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
}

export const CHANGELOG_PAGE_SIZE = 10;

/** Tag yang tampil di filter (hanya tag yang benar-benar dipakai). */
export const CHANGELOG_TAGS: ChangelogTag[] = [
  "feature",
  "ui",
  "performance",
];

export function isChangelogTag(value: string | undefined): value is ChangelogTag {
  return value !== undefined && (CHANGELOG_TAGS as string[]).includes(value);
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    id: "offline-packs-groups-2026-12-31",
    version: "1.2.3",
    date: "2026-12-31",
    tag: "ui",
    title: {
      en: "Offline packages: grouped, faster, always up to date",
      id: "Paket offline: berkelompok, lebih cepat, selalu terbaru",
      ja: "オフラインパッケージ：グループ化、高速化、常に最新",
    },
    description: {
      en: "Optional offline packages in Settings are now grouped (Qur'an texts, translations by language, others) and collapsed by default. Downloads run faster in parallel without re-downloading cached app files, the active text/translation from the basic package counts as downloaded, and only changed packages are marked for update with one “Update all” button.",
      id: "Paket offline tambahan di Pengaturan sekarang berkelompok (teks Al-Qur'an, terjemahan per bahasa, lainnya) dan terlipat secara default. Unduhan berjalan paralel lebih cepat tanpa mengunduh ulang file aplikasi yang sudah ter-cache, teks/terjemahan aktif dari paket dasar dihitung sudah terunduh, dan hanya paket yang berubah yang ditandai untuk diperbarui lewat satu tombol “Perbarui semua”.",
      ja: "設定の追加オフラインパッケージはグループ化され（クルアーン本文、言語別の翻訳、その他）、既定で折りたたまれました。ダウンロードは並行処理で高速化され、キャッシュ済みのアプリファイルは再取得せず、基本パッケージのアクティブな本文／翻訳はダウンロード済みとして扱われ、変更があったパッケージだけが「すべて更新」ボタンで更新対象になります。",
    },
  },
  {
    id: "offline-packs-2026-12-31",
    version: "1.2.1",
    date: "2026-12-31",
    tag: "feature",
    title: {
      en: "Offline packages in the installed app",
      id: "Paket offline di aplikasi terpasang",
      ja: "インストール済みアプリのオフラインパッケージ",
    },
    description: {
      en: "In the installed app (Settings), you can now download a basic package (all pages, app files and fonts, tajwid data, the active Qur'an text and translation) and optional packages for other texts and translations — each with its size, progress, cancel, delete, and retry, plus a “Download all” button and an update button when a new version is available. After downloading, every surah and juz can be opened without internet, even ones never opened before. Page titles and all texts now follow your language even offline. The Privacy Policy has been updated.",
      id: "Di aplikasi terpasang (Pengaturan), sekarang kamu bisa mengunduh paket dasar (semua halaman, file aplikasi dan font, data tajwid, teks Al-Qur'an dan terjemahan yang aktif) dan paket opsional untuk teks dan terjemahan lain — masing-masing dengan ukuran, progress, batal, hapus, coba ulang, plus tombol “Unduh semua” dan tombol perbarui bila ada versi baru. Setelah diunduh, semua surat dan juz bisa dibuka tanpa internet, termasuk yang belum pernah dibuka. Judul tab dan semua teks kini mengikuti bahasamu bahkan saat offline. Kebijakan Privasi sudah diperbarui.",
      ja: "インストール済みアプリ（設定）で、基本パッケージ（全ページ、アプリファイルとフォント、タジュウィードのデータ、アクティブなクルアーン本文と翻訳）と、他の本文・翻訳向けの任意パッケージをダウンロードできるようになりました。各パッケージにはサイズ、進行状況、キャンセル、削除、再試行があり、「すべてダウンロード」ボタンと新しいバージョンがあるときの更新ボタンも付いています。ダウンロード後は、まだ開いたことのないスーラやジュズも含め、すべてのスーラとジュズをインターネットなしで開けます。ページのタイトルとすべてのテキストがオフラインでもあなたの言語に従うようになりました。プライバシーポリシーも更新されています。",
    },
  },
  {
    id: "search-bookmarks-juz-texts-2026-12-29",
    version: "1.2",
    date: "2026-12-29",
    tag: "feature",
    title: {
      en: "Easier search, grouped bookmarks, juz reading, more Qur'an texts & tajwid colors (ALPHA)",
      id: "Pencarian lebih mudah, bookmark per surat, baca per juz, pilihan teks & tajwid warna (ALPHA)",
      ja: "検索の改善、スーラ別ブックマーク、ジュズ読み、本文の選択、タジュウィードの色付け（ALPHA）",
    },
    description: {
      en: "Surah search now ignores capital letters, accents, apostrophes, hyphens and spaces, so typing “annisa”, “an nisa” or “nisa” finds An-Nisa, and Arabic names can be searched without diacritics. Bookmarks are grouped per surah (expand/collapse with the saved verse count), verses are sorted by number, you can choose the group order (surah name A–Z or number 1–114), and search by surah name, number, “2:255”, or a word in the translation. The Read Qur'an page now has Surah and Juz tabs; your chosen tab is remembered, and Last Read continues in Juz when you read by Juz. A Juz page (juz 1–30) keeps translations, footnotes, copy, share, bookmark, jump to verse, and last read working. In Settings you can choose the Qur'an text: Uthmani Madinah, Indonesian Standard (MSI) with the LPMQ Isep Misbah font, or IndoPak with a matching font; the choice applies to surah pages, juz pages, and Verse of the Day. Tajwid Colors (ALPHA) is off by default and only turns on after you accept its warning; it works only with the Uthmani Madinah text, has an openable legend grouped by color (meaning, how to read, example verse), and lets you tap a colored letter to see its tajwid rule. “Report a tajwid color error” opens an email to the developer. The correction form for verses/translations is sent to QuranEnc (a third party). Tajwid colors have not been checked by a teacher — do not use them as a recitation reference. All new settings are included in .ldquran backup, and the Privacy Policy has been updated.",
      id: "Pencarian surat kini mengabaikan huruf besar/kecil, diakritik, apostrof, tanda hubung, dan spasi — ketik “annisa”, “an nisa”, atau “nisa” untuk menemukan An-Nisa, dan nama Arab bisa dicari tanpa harakat. Bookmark dikelompokkan per surat (bisa dibuka/tutup dengan jumlah ayat tersimpan), ayat urut dari kecil ke besar, urutan kelompok bisa dipilih (nama surat A–Z atau nomor 1–114), dan bisa dicari lewat nama/nomor surat, “2:255”, atau kata di terjemahan. Halaman Baca Qur'an kini punya tab Surah dan Juz; tab pilihanmu diingat, dan Terakhir Dibaca melanjutkan di Juz bila kamu membaca per juz. Halaman Juz (1–30) tetap mendukung terjemahan, catatan kaki, salin, bagikan, bookmark, lompat ayat, dan terakhir dibaca. Di Pengaturan kamu bisa memilih teks Al-Qur'an: Utsmani Madinah, Standar Indonesia (MSI) dengan font LPMQ Isep Misbah, atau IndoPak dengan font yang cocok; pilihan berlaku di halaman surat, juz, dan Ayat Hari Ini. Tajwid Warna (ALPHA) mati secara default dan baru menyala setelah kamu menyetujui peringatannya; hanya untuk teks Utsmani Madinah, dengan legenda yang bisa dibuka/ditutup dikelompokkan per warna (pengertian, cara baca, contoh ayat), dan huruf berwarna bisa diketuk untuk melihat hukumnya. Tombol “Laporkan warna salah ke pengembang” membuka email ke pengembang. Form koreksi ayat/terjemahan dikirim ke QuranEnc (pihak ketiga). Tajwid warna belum diperiksa guru — jangan dijadikan acuan bacaan. Semua pengaturan baru ikut backup .ldquran, dan Kebijakan Privasi sudah diperbarui.",
      ja: "スーラ検索が大文字・小文字、ダイアクリティック、アポストロフィ、ハイフン、空白を無視するようになり、“annisa”“an nisa”“nisa”でアン・ニサーを見つけられ、アラビア語名もハラカートなしで検索できます。ブックマークはスーラごとにまとめて表示され（保存した節の数付きで開閉可能）、節は番号順に並び、グループの並び順（スーラ名 A–Z または番号 1–114）を選べ、スーラ名・番号・“2:255”・訳文の言葉で検索できます。「クルアーンを読む」ページに「スーラ」と「ジュズ」のタブが付き、選んだタブは記憶され、ジュズで読んでいるときは「最後に読んだ箇所」もジュズで続けます。ジュズ1〜30のページでも翻訳・脚注・コピー・共有・ブックマーク・節への移動・最後に読んだ箇所が使えます。設定でクルアーンの本文を選べます：ウスマーニー・マディーナ、LPMQ Isep Misbah フォントのインドネシア標準（MSI）、対応フォントのインドパーク。選択はスーラ、ジュズ、「今日の一節」に反映されます。タジュウィードの色付け（ALPHA）は既定でオフ、警告に同意すると有効になり、ウスマーニー・マディーナ本文のみ対応です。色別にまとめた凡例（意味・読み方・例の節）は開閉でき、色の付いた文字をタップすると規則が表示されます。「色の誤りを開発者に報告」は開発者へのメールを開きます。節・翻訳の修正フォームは QuranEnc（第三者）へ送信されます。タジュウィードの色付けは教師による確認を受けておらず、読誦の基準にはしないでください。新しい設定はすべて .ldquran バックアップに含まれ、プライバシーポリシーも更新されています。",
    },
  },
  {
    id: "shalat-qibla-2026-12-28",
    version: "1.1",
    date: "2026-12-28",
    tag: "feature",
    title: {
      en: "Prayer times, qibla direction & more",
      id: "Jadwal shalat, arah kiblat & lainnya",
      ja: "礼拝時刻・キブラの方向など",
    },
    description: {
      en: "New Prayer Times & Qibla page: prayer times for your location (a chosen city, GPS, an estimate from your internet connection, or Jakarta as the default), a qibla compass with a Kaaba icon marking the direction, and the Kemenag RI method as the default for Indonesia. You can search for a city by name, and place names from GPS fill in automatically. Also: a new menu on computers with a More section, a Menu/Close button on phones, Privacy Policy and Terms pages, a “Save last read” button under each verse (no longer automatic; the saved verse stays highlighted with a “Last read” badge), a green prayer-method selector, clearer clickable buttons, a “page not found” page that now returns to Home, and a light, dark, or follow-device mode option. Dark mode uses soft green-grey colours instead of pure black.",
      id: "Halaman baru Jadwal Shalat & Arah Kiblat: jadwal shalat sesuai lokasimu (kota yang dipilih, GPS, perkiraan dari koneksi internet, atau Jakarta sebagai bawaan), kompas kiblat dengan ikon Ka'bah sebagai penanda arah, dan metode Kemenag RI sebagai bawaan untuk Indonesia. Kamu bisa mencari kota lewat namanya, dan nama tempat dari GPS terisi otomatis. Juga ada: menu baru di komputer dengan bagian Lainnya, tombol Menu/Tutup di ponsel, halaman Kebijakan Privasi dan Ketentuan Layanan, tombol “Simpan terakhir baca” di bawah tiap ayat (tidak lagi otomatis; ayat yang disimpan tetap disorot dengan tanda “Terakhir dibaca”), pilihan metode perhitungan berwarna hijau, tombol yang lebih mudah dikenali sebagai bisa diklik, halaman “tidak ditemukan” yang kini kembali ke Beranda, dan pilihan mode terang, gelap, atau sesuai perangkat. Mode gelap memakai warna hijau-abu yang lembut, bukan hitam pekat.",
      ja: "新しい「礼拝時刻とキブラ」ページ：選んだ都市・GPS・インターネット接続からのおおよその位置・デフォルトのジャカルタに応じた礼拝時刻、カアバのアイコンで方向を示すキブラコンパス、インドネシア向け既定の Kemenag RI 計算方法。都市名検索と、GPS の地名の自動表示にも対応しました。さらに、パソコン向けの新しいメニューと「その他」、スマートフォンの「メニュー／閉じる」ボタン、プライバシーポリシーと利用規約ページ、各節の「最後に読んだ箇所に保存」ボタン（自動保存は廃止、保存した節は「最後に読んだ箇所」の印付きで強調表示）、緑色の計算方法の選択画面、クリックできる要素が分かりやすい表示、ホームへ戻るようになった「ページが見つかりません」画面、ライト／ダーク／端末に合わせるモードの切り替えを追加しました。ダークモードは真っ黒ではなく柔らかい緑がかった灰色を使います。",
    },
  },
  {
    id: "major-update-2026-12-27",
    version: "1.0",
    date: "2026-12-27",
    tag: "feature",
    title: {
      en: "Major update",
      id: "Pembaruan besar",
      ja: "大幅アップデート",
    },
    description: {
      en: "A modern new look with QuranEnc translations in English, Indonesian (including Kemenag), and Japanese via the Islamic Content portal (dev.islamiccontent.org). The Home page now shows Verse of the Day; Last Read is only on Read Qur'an; Bookmarks are only on the Bookmarks page. Every verse has copy, share, bookmark, and suggest a correction (sent straight to QuranEnc). Also: surah search, jump to verse, a Settings page (separate text sizes for website text and Qur'an verses, plus an Install App button), a floating menu at the bottom of phone screens, backup and restore of all data with a .ldquran file, a website suggestion form on the About page, and this Update Log page. Pages now stay fast while translation data can be updated without updating the app.",
      id: "Tampilan baru yang modern dengan terjemahan QuranEnc dalam Bahasa Inggris, Indonesia (termasuk Kemenag), dan Jepang dari portal Islamic Content (dev.islamiccontent.org). Beranda kini menampilkan Ayat Hari Ini; Terakhir Dibaca hanya di halaman Baca Qur'an; Bookmark hanya di halaman Bookmark. Di setiap ayat ada tombol salin, bagikan, bookmark, dan usulkan koreksi (langsung dikirim ke QuranEnc). Juga ada: pencarian surat, lompat ke ayat, halaman Pengaturan (ukuran teks website dan ayat Qur'an diatur terpisah, plus tombol Instal Aplikasi), menu mengambang di bagian bawah layar ponsel, cadangkan & pulihkan semua data lewat file .ldquran, form saran website di halaman Tentang, dan halaman Log Pembaruan ini. Halaman kini tetap cepat dibuka dan data terjemahan bisa diperbarui tanpa harus memperbarui aplikasi.",
      ja: "モダンな新しいデザインと、Islamic Content ポータル（dev.islamiccontent.org）経由の QuranEnc による英語・インドネシア語（Kemenag 版含む）・日本語翻訳。ホームには「今日の節」を表示し、「最後に読んだ箇所」は閲覧ページのみ、ブックマークは専用ページのみに。各節でコピー・共有・ブックマーク・修正提案（QuranEnc へ直接送信）ができます。スーラ検索、節への移動、設定ページ（ウェブ文字とクルアーン節の文字サイズを別々に調整、アプリのインストールボタン付き）、スマートフォン画面下部のメニュー、.ldquran ファイルでの全データのバックアップと復元、概要ページのサイト改善フォーム、この更新履歴ページも追加しました。翻訳データはアプリを更新しなくても更新でき、ページは引き続き快適に開けます。",
    },
  },
  {
    id: "installable-offline",
    version: "0.7",
    date: "2026-01-20",
    tag: "feature",
    title: {
      en: "Install & read without internet",
      id: "Bisa dipasang & dibaca tanpa internet",
      ja: "インストールしてネットなしで読む",
    },
    description: {
      en: "The app can now be installed on your device and opened without an internet connection.",
      id: "Aplikasi kini bisa dipasang di perangkat dan dibuka tanpa koneksi internet.",
      ja: "アプリを端末にインストールでき、インターネットなしでも開けます。",
    },
  },
  {
    id: "ssg-surah-pages",
    version: "0.6",
    date: "2025-07-11",
    tag: "performance",
    title: {
      en: "Faster surah pages",
      id: "Halaman surat lebih cepat",
      ja: "スーラページの高速化",
    },
    description: {
      en: "Surah pages became much faster to load.",
      id: "Halaman surat jadi jauh lebih cepat dimuat.",
      ja: "スーラページの読み込みが大幅に速くなりました。",
    },
  },
  {
    id: "public-beta",
    version: "0.5",
    date: "2025-07-10",
    tag: "feature",
    title: {
      en: "Public Beta",
      id: "Beta publik",
      ja: "公開ベータ",
    },
    description: {
      en: "The web app became fully usable.",
      id: "Aplikasi web kini bisa dipakai secara lengkap.",
      ja: "ウェブアプリが一通り使えるようになりました。",
    },
  },
  {
    id: "navigation-update",
    version: "0.3",
    date: "2025-07-09",
    tag: "ui",
    title: {
      en: "Navigation update",
      id: "Update navigasi",
      ja: "ナビゲーション更新",
    },
    description: {
      en: "Page navigation was improved.",
      id: "Navigasi antar halaman diperbaiki.",
      ja: "ページ間のナビゲーションを改善しました。",
    },
  },
  {
    id: "pagination-font-size",
    version: "0.2",
    date: "2025-07-07",
    tag: "feature",
    title: {
      en: "Text size control & page navigation",
      id: "Ukuran huruf & pindah halaman",
      ja: "文字サイズとページ移動",
    },
    description: {
      en: "Added text size controls and page navigation for the surah list.",
      id: "Menambahkan pengatur ukuran huruf dan pindah halaman untuk daftar surat.",
      ja: "文字サイズの調整と、スーラ一覧のページ移動を追加しました。",
    },
  },
  {
    id: "first-version",
    version: "0.1",
    date: "2025-07-05",
    tag: "feature",
    title: {
      en: "First version",
      id: "Versi pertama",
      ja: "最初のバージョン",
    },
    description: {
      en: "The first version of the app: home page, navigation menu, animations, footer, and a menu for phones.",
      id: "Versi pertama aplikasi: beranda, menu navigasi, animasi, bagian bawah halaman, dan menu untuk ponsel.",
      ja: "最初のバージョン：ホーム、ナビゲーション、アニメーション、フッター、スマートフォン用メニュー。",
    },
  },
];

export interface ChangelogPage {
  entries: ChangelogEntry[];
  totalPage: number;
  currentPage: number;
  total: number;
}

/**
 * Ambil satu halaman log pembaruan (maks CHANGELOG_PAGE_SIZE = 10 entri),
 * opsional difilter berdasarkan tag.
 */
export function getChangelogPage(
  requestedPage: number,
  tag?: ChangelogTag,
): ChangelogPage {
  const filtered = tag
    ? CHANGELOG.filter((entry) => entry.tag === tag)
    : CHANGELOG;
  const total = filtered.length;
  const totalPage = Math.max(1, Math.ceil(total / CHANGELOG_PAGE_SIZE));
  const currentPage = Number.isFinite(requestedPage)
    ? Math.min(Math.max(Math.trunc(requestedPage), 1), totalPage)
    : 1;
  const start = (currentPage - 1) * CHANGELOG_PAGE_SIZE;
  return {
    entries: filtered.slice(start, start + CHANGELOG_PAGE_SIZE),
    totalPage,
    currentPage,
    total,
  };
}
