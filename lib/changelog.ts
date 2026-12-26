// Log pembaruan kurasi dari riwayat Git proyek (main).
// Bukan daftar semua commit: hanya perubahan penting yang dikelompokkan
// menjadi milestone, urut terbaru dulu. Hash pendek commit disertakan
// sebagai tautan ke GitHub.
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
  /** Hash pendek commit Git terkait di branch main. */
  commits: string[];
  tag: ChangelogTag;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
}

export const CHANGELOG_PAGE_SIZE = 10;

export const CHANGELOG: ChangelogEntry[] = [
  {
    id: "tailwind-4-3-5",
    date: "2026-12-27",
    commits: ["ac7779d"],
    tag: "fix",
    title: {
      en: "Tailwind CSS 4.3.5",
      id: "Tailwind CSS 4.3.5",
      ja: "Tailwind CSS 4.3.5",
    },
    description: {
      en: "Upgraded Tailwind CSS and @tailwindcss/postcss to 4.3.5 to remove the Node.js DEP0205 deprecation warning caused by module.register().",
      id: "Upgrade Tailwind CSS dan @tailwindcss/postcss ke 4.3.5 untuk menghilangkan peringatan deprecation Node.js DEP0205 dari module.register().",
      ja: "module.register() による Node.js の DEP0205 非推奨警告を解消するため、Tailwind CSS と @tailwindcss/postcss を 4.3.5 に更新しました。",
    },
  },
  {
    id: "home-focus-pinned-navbar",
    date: "2026-12-27",
    commits: ["5f0659c"],
    tag: "ui",
    title: {
      en: "Focused home & pinned navigation",
      id: "Beranda lebih fokus & navbar menempel",
      ja: "ホームを整理しナビゲーションを固定",
    },
    description: {
      en: "Verse of the Day now sits where Last Read used to be. Last Read is only on Read Qur'an and Bookmarks only on the Bookmarks page, so nothing is repeated. The top header and mobile bottom navbar are fixed (with safe-area support) so they never shift while scrolling.",
      id: "Ayat Hari Ini kini menempati posisi Terakhir Dibaca. Terakhir Dibaca hanya ada di halaman Baca Qur'an dan Bookmark hanya di halaman Bookmark agar tidak redundan. Header atas dan navbar bawah mobile dibuat fixed (dengan dukungan safe-area) supaya tidak bergeser saat scroll.",
      ja: "「今日の節」を「最後に読んだ箇所」の位置に移動しました。「最後に読んだ箇所」はクルアーンを読むページのみ、「ブックマーク」はブックマークページのみに表示し、重複をなくしました。上部ヘッダーとモバイル下部ナビは fixed（セーフエリア対応）になり、スクロールしても位置がずれません。",
    },
  },
  {
    id: "ldquran-backup",
    date: "2026-12-27",
    commits: ["a3bc916"],
    tag: "feature",
    title: {
      en: ".ldquran backup & restore",
      id: "Backup & restore .ldquran",
      ja: ".ldquran バックアップと復元",
    },
    description: {
      en: "Export all app data (settings, bookmarks, last read) into one .ldquran file and import it on another device or browser. The format is strictly validated and versioned.",
      id: "Ekspor semua data aplikasi (pengaturan, bookmark, terakhir dibaca) ke satu file .ldquran dan impor di perangkat atau browser lain. Formatnya divalidasi ketat dan berversi.",
      ja: "設定・ブックマーク・最後に読んだ箇所のすべてのデータを .ldquran ファイル1つにエクスポートし、別の端末やブラウザでインポートできます。形式は厳密に検証され、バージョン管理されています。",
    },
  },
  {
    id: "bookmarks-page-menu",
    date: "2026-12-27",
    commits: ["1abeef1"],
    tag: "feature",
    title: {
      en: "Bookmarks page & menu",
      id: "Halaman & menu Bookmark",
      ja: "ブックマークページとメニュー",
    },
    description: {
      en: "Added a dedicated Bookmarks menu and page (/bookmarks). It stays visible even when empty and explains how to bookmark a verse. Also fixed the hydration warning from the pre-paint font script and refreshed the Settings header.",
      id: "Menambah menu dan halaman Bookmark khusus (/bookmarks). Tetap tampil walau belum ada bookmark dan menjelaskan cara mem-bookmark ayat. Juga memperbaiki warning hidrasi dari script font sebelum paint dan memperbarui header Pengaturan.",
      ja: "専用のブックマークメニューとページ（/bookmarks）を追加しました。ブックマークが空でも表示され、節のブックマーク方法を説明します。描画前のフォントスクリプトによるハイドレーション警告も修正し、設定ページのヘッダーも更新しました。",
    },
  },
  {
    id: "settings-page-floating-nav",
    date: "2026-12-27",
    commits: ["a712a4d"],
    tag: "ui",
    title: {
      en: "Settings page & floating mobile navbar",
      id: "Halaman Pengaturan & navbar mobile mengambang",
      ja: "設定ページとフローティングモバイルナビ",
    },
    description: {
      en: "Settings moved from the bottom-right popup into its own /settings page, accessible from the navbar. Mobile navigation is now a floating pill at the bottom with icons.",
      id: "Pengaturan dipindah dari popup kanan bawah ke halaman /settings sendiri yang diakses dari navbar. Navigasi mobile kini berupa pill mengambang di bawah dengan ikon.",
      ja: "設定は右下のポップアップから独立した /settings ページに移動し、ナビゲーションバーからアクセスできます。モバイルのナビゲーションはアイコン付きのフローティングピルになりました。",
    },
  },
  {
    id: "verse-actions-search-votd-feedback",
    date: "2026-12-27",
    commits: ["2df242b"],
    tag: "feature",
    title: {
      en: "Verse actions, search, Verse of the Day & feedback",
      id: "Aksi ayat, pencarian, Ayat Hari Ini & umpan balik",
      ja: "節の操作・検索・今日の節・フィードバック",
    },
    description: {
      en: "Each verse now has Copy, Share, Bookmark, and Suggest a correction (sent straight to QuranEnc). Added surah search, jump-to-verse, Verse of the Day on the home page, a website suggestion form to the developer, and separate font sizes for website text and Qur'an verses.",
      id: "Setiap ayat kini punya Salin, Bagikan, Bookmark, dan Usulkan koreksi (langsung dikirim ke QuranEnc). Ditambah pencarian surat, lompat ke ayat, Ayat Hari Ini di beranda, form saran website ke pengembang, serta ukuran font terpisah untuk teks website dan ayat Qur'an.",
      ja: "各節にコピー・共有・ブックマーク・修正提案（QuranEnc へ直接送信）を追加しました。スーラ検索、節へのジャンプ、ホームの「今日の節」、開発者へのサイト改善フォーム、ウェブサイト文字とクルアーン節文字のフォントサイズ分離も追加しています。",
    },
  },
  {
    id: "quranenc-docs-islamiccontent",
    date: "2026-12-27",
    commits: ["2aadb5d"],
    tag: "docs",
    title: {
      en: "QuranEnc source documented at dev.islamiccontent.org",
      id: "Sumber QuranEnc didokumentasikan di dev.islamiccontent.org",
      ja: "QuranEnc の情報源を dev.islamiccontent.org に記載",
    },
    description: {
      en: "Documentation and attribution now point to the Islamic Content developer portal (dev.islamiccontent.org/docs). The service used is QuranEnc, whose API remains at https://quranenc.com/api/v1 — the portal itself is documentation only.",
      id: "Dokumentasi dan atribusi kini mengarah ke portal pengembang Islamic Content (dev.islamiccontent.org/docs). Layanan yang dipakai adalah QuranEnc, dengan API tetap di https://quranenc.com/api/v1 — portal tersebut hanya dokumentasi.",
      ja: "ドキュメントとクレジットを Islamic Content 開発者ポータル（dev.islamiccontent.org/docs）に更新しました。使用しているのは QuranEnc サービスで、API は引き続き https://quranenc.com/api/v1 です（ポータルはドキュメントのみ）。",
    },
  },
  {
    id: "copy-install-app-fixes",
    date: "2026-12-27",
    commits: ["c389771", "703bd36"],
    tag: "fix",
    title: {
      en: "Copy & Install App fixes",
      id: "Perbaikan teks & tombol Instal Aplikasi",
      ja: "文言とアプリインストールの修正",
    },
    description: {
      en: "Home screen copy now mentions the English translation, the SSR copy was fixed, and an Install App button appears inside settings when the browser supports installation.",
      id: "Teks beranda kini menyebut terjemahan bahasa Inggris, copy SSR diperbaiki, dan tombol Instal Aplikasi muncul di pengaturan saat browser mendukung pemasangan.",
      ja: "ホームの文言に英語訳を追加し、SSR の文言を修正、インストール対応ブラウザ向けに設定内へ「アプリをインストール」ボタンを追加しました。",
    },
  },
  {
    id: "major-overhaul-nextjs16-quranenc",
    date: "2026-12-27",
    commits: ["f777434"],
    tag: "feature",
    title: {
      en: "Major overhaul: Next.js 16.5 + QuranEnc",
      id: "Overhaul besar: Next.js 16.5 + QuranEnc",
      ja: "大規模刷新: Next.js 16.5 + QuranEnc",
    },
    description: {
      en: "Rebuilt the app on Next.js 16.5 with Cache Components, the QuranEnc API (English, Indonesian incl. Kemenag, and Japanese translations), a modern UI, last-read tracking, settings, and offline PWA support.",
      id: "Aplikasi dibangun ulang dengan Next.js 16.5 + Cache Components, API QuranEnc (terjemahan Inggris, Indonesia termasuk Kemenag, dan Jepang), UI modern, fitur terakhir dibaca, pengaturan, dan PWA offline.",
      ja: "Next.js 16.5 と Cache Components で作り直し、QuranEnc API（英語・インドネシア語（Kemenag 版含む）・日本語）を採用。モダンな UI、最後に読んだ箇所、設定、オフライン PWA 対応を追加しました。",
    },
  },
  {
    id: "pwa-pnpm",
    date: "2026-01-20",
    commits: ["2e00a89", "fc0652f", "bd19752", "ca736a5"],
    tag: "pwa",
    title: {
      en: "PWA support & pnpm migration",
      id: "Dukungan PWA & migrasi ke pnpm",
      ja: "PWA 対応と pnpm への移行",
    },
    description: {
      en: "Added an installable PWA with an offline service worker (async/await) and migrated the package manager to pnpm.",
      id: "Menambahkan PWA yang bisa dipasang dengan service worker offline (async/await) dan bermigrasi ke pnpm.",
      ja: "オフライン対応の Service Worker（async/await）を備えたインストール可能な PWA を追加し、パッケージマネージャーを pnpm に移行しました。",
    },
  },
  {
    id: "ssg-surah-pages",
    date: "2025-07-11",
    commits: ["b14fe21"],
    tag: "performance",
    title: {
      en: "Faster surah pages with SSG",
      id: "Halaman surat lebih cepat dengan SSG",
      ja: "SSG でスーラページを高速化",
    },
    description: {
      en: "Surah pages are now statically generated so they load much faster.",
      id: "Halaman surat kini di-generate statis sehingga jauh lebih cepat dimuat.",
      ja: "スーラページを静的生成するようにし、読み込みが大幅に速くなりました。",
    },
  },
  {
    id: "public-beta",
    date: "2025-07-10",
    commits: ["ca40257"],
    tag: "feature",
    title: {
      en: "Public Beta: fully functional",
      id: "Beta publik: berfungsi penuh",
      ja: "公開ベータ: 全機能が動作",
    },
    description: {
      en: "The web app became fully functional with refactored data fetching and a new ButtonLink component.",
      id: "Aplikasi web menjadi berfungsi penuh dengan refactor pengambilan data dan komponen ButtonLink baru.",
      ja: "データ取得を整理し、ButtonLink コンポーネントを追加して、ウェブアプリが一通り動作するようになりました。",
    },
  },
  {
    id: "navigation-typescript-fetch",
    date: "2025-07-09",
    commits: ["c861d7c"],
    tag: "ui",
    title: {
      en: "Navigation update & TypeScript fetch module",
      id: "Update navigasi & modul fetch TypeScript",
      ja: "ナビゲーション更新と TypeScript fetch モジュール",
    },
    description: {
      en: "Finalized navigation and moved the surah fetch module to TypeScript (.ts).",
      id: "Navigasi akhirnya dibereskan dan modul fetch surat dipindah ke TypeScript (.ts).",
      ja: "ついにナビゲーションを整理し、スーラ取得モジュールを TypeScript（.ts）に移動しました。",
    },
  },
  {
    id: "pagination-font-size",
    date: "2025-07-07",
    commits: ["a64e85d", "5d29fb5", "1d9a35b"],
    tag: "feature",
    title: {
      en: "Pagination prep & custom font size",
      id: "Persiapan pagination & ukuran font kustom",
      ja: "ページネーション準備とカスタムフォントサイズ",
    },
    description: {
      en: "Updated data fetching, prepared pagination, and added a custom font size control in the app.",
      id: "Memperbarui pengambilan data, menyiapkan pagination, dan menambahkan pengatur ukuran font kustom.",
      ja: "データ取得を更新してページネーションの準備をし、アプリ内でフォントサイズを調整できるようにしました。",
    },
  },
  {
    id: "first-version-nextjs-migration",
    date: "2025-07-05",
    commits: [
      "20a8456",
      "aa4e93d",
      "9491286",
      "bf77396",
      "09164ef",
      "0f7a966",
      "9f2560a",
      "4636aef",
      "f098f58",
      "5404cfb",
      "2364b96",
    ],
    tag: "feature",
    title: {
      en: "First version & Next.js migration",
      id: "Versi pertama & migrasi ke Next.js",
      ja: "最初のバージョンと Next.js への移行",
    },
    description: {
      en: "Started from the homepage, migrated from Vite to Next.js, and polished the navbar, animations, metadata, sticky footer, and mobile navbar style.",
      id: "Dimulai dari homepage, migrasi dari Vite ke Next.js, lalu merapikan navbar, animasi, metadata, sticky footer, dan gaya navbar mobile.",
      ja: "ホームページから始め、Vite から Next.js へ移行。ナビゲーションバー、アニメーション、メタデータ、フッター、モバイルナビのスタイルを整えました。",
    },
  },
];

export interface ChangelogPage {
  entries: ChangelogEntry[];
  totalPage: number;
  currentPage: number;
  total: number;
}

/** Ambil satu halaman log pembaruan (maks CHANGELOG_PAGE_SIZE = 10 entri). */
export function getChangelogPage(requestedPage: number): ChangelogPage {
  const total = CHANGELOG.length;
  const totalPage = Math.max(1, Math.ceil(total / CHANGELOG_PAGE_SIZE));
  const currentPage = Number.isFinite(requestedPage)
    ? Math.min(Math.max(Math.trunc(requestedPage), 1), totalPage)
    : 1;
  const start = (currentPage - 1) * CHANGELOG_PAGE_SIZE;
  return {
    entries: CHANGELOG.slice(start, start + CHANGELOG_PAGE_SIZE),
    totalPage,
    currentPage,
    total,
  };
}
