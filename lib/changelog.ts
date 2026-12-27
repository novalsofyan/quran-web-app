// Log pembaruan kurasi dari riwayat Git proyek (main).
// Isinya hanya informasi yang berguna untuk PENGGUNA: fitur aplikasi,
// perubahan UI, perbaikan yang terasa, termasuk perubahan sumber API
// (mis. QuranEnc / Islamic Content). Perubahan developer/tooling internal
// (mis. upgrade Tailwind, refactor, dokumentasi internal) TIDAK dimasukkan.
// Bahasa harus SINGKAT dan tidak terlalu teknis (keputusan pemilik
// 2026-12-27) dan TIDAK menampilkan hash/tautan commit GitHub ke pengguna.
// Bukan daftar semua commit: hanya milestone penting yang dikelompokkan,
// urut terbaru dulu.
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
  | "pwa"
  | "performance";

export interface ChangelogEntry {
  /** Identitas unik entri (dipakai sebagai key React). */
  id: string;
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
  "fix",
  "api",
  "pwa",
  "performance",
];

export function isChangelogTag(value: string | undefined): value is ChangelogTag {
  return value !== undefined && (CHANGELOG_TAGS as string[]).includes(value);
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    id: "optimized-ssr-fresh-data",
    date: "2026-12-27",
    tag: "performance",
    title: {
      en: "Faster pages, fresher data",
      id: "Halaman lebih cepat, data lebih baru",
      ja: "高速で新しいデータのページ",
    },
    description: {
      en: "Surah pages are now rendered on the server instead of fully static, so translation data can refresh without rebuilding while the page stays fast.",
      id: "Halaman surat kini dirender di server, bukan sepenuhnya statis, jadi data terjemahan bisa diperbarui tanpa build ulang sementara halaman tetap cepat.",
      ja: "スーラページを完全な静的生成からサーバー描画に変更し、再ビルドなしで翻訳データを更新できるようにしました。ページの速さも保ちます。",
    },
  },
  {
    id: "home-focus-pinned-navbar",
    date: "2026-12-27",
    tag: "ui",
    title: {
      en: "Focused home & pinned navigation",
      id: "Beranda lebih rapi & navbar menetap",
      ja: "ホームを整理しナビを固定",
    },
    description: {
      en: "Verse of the Day now sits where Last Read was. Last Read only appears on Read Qur'an and Bookmarks only on its own page. The top header and mobile bottom navbar stay in place while scrolling.",
      id: "Ayat Hari Ini kini di posisi Terakhir Dibaca. Terakhir Dibaca hanya di halaman Baca Qur'an, Bookmark hanya di halaman Bookmark. Header atas dan navbar bawah mobile tidak bergeser saat scroll.",
      ja: "「今日の節」を「最後に読んだ箇所」の位置に移動。「最後に読んだ箇所」は閲覧ページのみ、「ブックマーク」は専用ページのみに表示。ヘッダーと下部ナビはスクロールしても動きません。",
    },
  },
  {
    id: "ldquran-backup",
    date: "2026-12-27",
    tag: "feature",
    title: {
      en: "Backup & restore (.ldquran)",
      id: "Backup & restore (.ldquran)",
      ja: "バックアップと復元（.ldquran）",
    },
    description: {
      en: "Export all app data (settings, bookmarks, last read) into one .ldquran file and import it on another device or browser.",
      id: "Ekspor semua data aplikasi (pengaturan, bookmark, terakhir dibaca) ke satu file .ldquran dan impor di perangkat atau browser lain.",
      ja: "設定・ブックマーク・最後に読んだ箇所をまとめて .ldquran ファイル1つにエクスポートし、別の端末やブラウザでインポートできます。",
    },
  },
  {
    id: "bookmarks-page-menu",
    date: "2026-12-27",
    tag: "feature",
    title: {
      en: "Bookmarks menu",
      id: "Menu Bookmark",
      ja: "ブックマークメニュー",
    },
    description: {
      en: "New Bookmarks menu with its own page. It stays visible even when empty and shows how to bookmark a verse.",
      id: "Menu Bookmark baru dengan halaman sendiri. Tetap tampil walau belum ada bookmark dan menjelaskan cara mem-bookmark ayat.",
      ja: "専用ページ付きのブックマークメニューを追加。空でも表示され、節のブックマーク方法を案内します。",
    },
  },
  {
    id: "settings-page-floating-nav",
    date: "2026-12-27",
    tag: "ui",
    title: {
      en: "Settings page & floating mobile navbar",
      id: "Halaman Pengaturan & navbar bawah",
      ja: "設定ページとフローティングナビ",
    },
    description: {
      en: "Settings moved from the bottom-right popup to its own page. On mobile, the navigation is now a floating pill at the bottom.",
      id: "Pengaturan dipindah dari popup kanan bawah ke halaman sendiri. Di mobile, navigasi kini berupa pill mengambang di bawah.",
      ja: "設定を右下のポップアップから専用ページへ移動。モバイルではナビゲーションが下部のフローティングピルになりました。",
    },
  },
  {
    id: "verse-actions-search-votd-feedback",
    date: "2026-12-27",
    tag: "feature",
    title: {
      en: "Verse actions, search, Verse of the Day & feedback",
      id: "Aksi ayat, pencarian, Ayat Hari Ini & saran",
      ja: "節の操作・検索・今日の節・ご意見",
    },
    description: {
      en: "Copy, share, bookmark, and suggest a correction on every verse. Plus surah search, jump to verse, Verse of the Day on the home page, a suggestion form for this website, and separate font sizes for website text and Qur'an verses.",
      id: "Salin, bagikan, bookmark, dan usulkan koreksi di setiap ayat. Ditambah pencarian surat, lompat ke ayat, Ayat Hari Ini di beranda, form saran website, dan ukuran font terpisah untuk teks website dan ayat Qur'an.",
      ja: "各節でコピー・共有・ブックマーク・修正提案が可能に。スーラ検索、節への移動、ホームの「今日の節」、サイトへのご意見フォーム、ウェブ文字とクルアーン節のフォントサイズ分離も追加しました。",
    },
  },
  {
    id: "quranenc-islamiccontent-source",
    date: "2026-12-27",
    tag: "api",
    title: {
      en: "QuranEnc API via Islamic Content",
      id: "API QuranEnc via Islamic Content",
      ja: "Islamic Content 経由の QuranEnc API",
    },
    description: {
      en: "Translation data comes from the QuranEnc service listed on the Islamic Content developer portal (dev.islamiccontent.org). The API address remains https://quranenc.com/api/v1.",
      id: "Data terjemahan bersumber dari layanan QuranEnc yang terdaftar di portal pengembang Islamic Content (dev.islamiccontent.org). Alamat API tetap https://quranenc.com/api/v1.",
      ja: "翻訳データは Islamic Content 開発者ポータル（dev.islamiccontent.org）に掲載の QuranEnc サービスから取得します。API アドレスは https://quranenc.com/api/v1 のままです。",
    },
  },
  {
    id: "copy-install-app-fixes",
    date: "2026-12-27",
    tag: "fix",
    title: {
      en: "Install App button & copy fixes",
      id: "Tombol Instal Aplikasi & perbaikan teks",
      ja: "インストールボタンと文言の修正",
    },
    description: {
      en: "An Install App button now appears in settings when the browser supports it, and some text on the home page and server-rendered pages was corrected.",
      id: "Tombol Instal Aplikasi kini muncul di Pengaturan saat browser mendukung, dan beberapa teks di beranda serta halaman dirender server diperbaiki.",
      ja: "対応ブラウザでは設定に「アプリをインストール」ボタンが表示されます。ホーム画面とサーバー描画ページの文言も修正しました。",
    },
  },
  {
    id: "major-overhaul-nextjs16-quranenc",
    date: "2026-12-27",
    tag: "feature",
    title: {
      en: "Major update: new look & QuranEnc translations",
      id: "Pembaruan besar: tampilan baru & terjemahan QuranEnc",
      ja: "大幅リニューアル: 新しいデザインと QuranEnc 翻訳",
    },
    description: {
      en: "The app was rebuilt with a modern look, QuranEnc translations in English, Indonesian (including Kemenag), and Japanese, last-read tracking, settings, and offline support.",
      id: "Aplikasi dibangun ulang dengan tampilan modern, terjemahan QuranEnc dalam Bahasa Inggris, Indonesia (termasuk Kemenag), dan Jepang, fitur terakhir dibaca, pengaturan, dan dukungan offline.",
      ja: "モダンなデザインで作り直し、QuranEnc の英語・インドネシア語（Kemenag 版含む）・日本語翻訳、最後に読んだ箇所、設定、オフライン対応を追加しました。",
    },
  },
  {
    id: "pwa-pnpm",
    date: "2026-01-20",
    tag: "pwa",
    title: {
      en: "Installable app (PWA)",
      id: "Bisa dipasang & dibuka offline (PWA)",
      ja: "インストール可能なアプリ（PWA）",
    },
    description: {
      en: "The app can now be installed on your device and opened offline.",
      id: "Aplikasi kini bisa dipasang di perangkat dan dibuka saat offline.",
      ja: "アプリを端末にインストールでき、オフラインでも開けます。",
    },
  },
  {
    id: "ssg-surah-pages",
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
    date: "2025-07-07",
    tag: "feature",
    title: {
      en: "Pagination prep & custom font size",
      id: "Persiapan pagination & ukuran font kustom",
      ja: "ページネーション準備とカスタムフォントサイズ",
    },
    description: {
      en: "Added a font size control and prepared page navigation for the surah list.",
      id: "Menambahkan pengatur ukuran font dan menyiapkan navigasi halaman untuk daftar surat.",
      ja: "フォントサイズ調整を追加し、スーラ一覧のページ移動の準備をしました。",
    },
  },
  {
    id: "first-version",
    date: "2025-07-05",
    tag: "feature",
    title: {
      en: "First version",
      id: "Versi pertama",
      ja: "最初のバージョン",
    },
    description: {
      en: "The first version of the app: home page, navbar, animations, footer, and mobile navbar.",
      id: "Versi pertama aplikasi: beranda, navbar, animasi, footer, dan navbar mobile.",
      ja: "最初のバージョン：ホーム、ナビゲーションバー、アニメーション、フッター、モバイルナビ。",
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
