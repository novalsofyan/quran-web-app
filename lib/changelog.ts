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
    id: "shalat-qibla-2026-12-28",
    version: "1.1",
    date: "2026-12-28",
    tag: "feature",
    title: {
      en: "Prayer times, qibla & more",
      id: "Jadwal shalat, kiblat & lainnya",
      ja: "礼拝時刻・キブラなど",
    },
    description: {
      en: "New Prayer Times & Qibla page: prayer times for your location (saved city, GPS, IP estimate, or Jakarta default), a qibla compass, and the Kemenag RI method as the default for Indonesia. You can search for a city by name, and GPS place names are filled in automatically. Also: a new desktop navbar with a More menu, a Menu/Close button on mobile, Privacy Policy and Terms pages, a “Save last read” button under each verse (no longer automatic; the saved verse stays highlighted with a “Last read” badge), a custom green method dropdown, clearer pointer on clickable items, the 404 page now returns to Home, and a light/dark mode switcher. The dark theme follows your device by default and uses a soft green-grey palette (background #141C18, cards #1C2621) instead of pure black.",
      id: "Halaman baru Jadwal Shalat & Kiblat: jadwal shalat sesuai lokasi (kota pilihan, GPS, perkiraan IP, atau default Jakarta), kompas kiblat, dan metode Kemenag RI sebagai default untuk Indonesia. Lokasi bisa dicari lewat nama kota, dan nama tempat GPS terisi otomatis. Juga: navbar desktop baru dengan menu Lainnya, tombol Menu/Tutup di mobile, halaman Kebijakan Privasi dan Ketentuan Layanan, tombol “Simpan terakhir baca” di bawah tiap ayat (tidak lagi otomatis; ayat yang disimpan tetap disorot dengan lencana “Terakhir dibaca”), dropdown metode hijau custom, kursor yang lebih jelas pada item yang bisa diklik, halaman 404 kini kembali ke Beranda, dan switcher mode terang/gelap. Tema gelap mengikuti perangkat secara default dan memakai palet abu gelap kehijauan (latar #141C18, kartu #1C2621), bukan hitam pekat.",
      ja: "新しい「礼拝時刻とキブラ」ページ：選んだ都市・GPS・IP 推定・デフォルトのジャカルタに応じた礼拝時刻、キブラのコンパス、インドネシア向け既定の Kemenag RI 計算方法。都市名検索と GPS 地名の自動表示にも対応しました。さらに、デスクトップの新しいナビゲーションバーと「その他」メニュー、モバイルの「メニュー／閉じる」ボタン、プライバシーポリシーと利用規約ページ、各節の「最後に読んだ箇所に保存」ボタン（自動保存は廃止、保存した節は「最後に読んだ箇所」バッジ付きで強調表示）、緑テーマのカスタム計算方法ドロップダウン、クリック可能な要素のポインター表示、404 ページのホームへの戻り先、ライト/ダークモードの切り替えを追加しました。ダークテーマは既定で端末の設定に従い、真っ黒ではなく緑がかった暗いグレーの配色（背景 #141C18、カード #1C2621）を使用します。",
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
      en: "Modern new look with QuranEnc translations in English, Indonesian (including Kemenag), and Japanese via the Islamic Content portal (dev.islamiccontent.org). The home page now shows Verse of the Day; Last Read is only on Read Qur'an; Bookmarks only on the Bookmarks page. Every verse has copy, share, bookmark, and suggest a correction (sent straight to QuranEnc). Also: surah search, jump to verse, a Settings page (separate font sizes for website text and Qur'an verses, plus an Install App button), a floating mobile bottom navbar, .ldquran backup & restore of all data, a website suggestion form on the About page, and this Update Log page. Pages now use optimized server rendering (SSR): translation data can refresh without rebuilding the app while pages stay fast.",
      id: "Tampilan baru yang modern dengan terjemahan QuranEnc dalam Bahasa Inggris, Indonesia (termasuk Kemenag), dan Jepang dari portal Islamic Content (dev.islamiccontent.org). Beranda kini menampilkan Ayat Hari Ini; Terakhir Dibaca hanya di halaman Baca Qur'an; Bookmark hanya di halaman Bookmark. Di setiap ayat ada tombol salin, bagikan, bookmark, dan usulkan koreksi (langsung ke QuranEnc). Ada pencarian surat, lompat ke ayat, halaman Pengaturan (ukuran font terpisah untuk teks website dan ayat Qur'an, plus tombol Instal Aplikasi), navbar mobile mengambang di bawah, backup & restore semua data lewat file .ldquran, form saran website di halaman Tentang, serta halaman Log Pembaruan ini. Halaman kini memakai SSR teroptimasi: data terjemahan bisa diperbarui tanpa memperbarui aplikasi dan halaman tetap cepat.",
      ja: "モダンな新しいデザインと、Islamic Content ポータル（dev.islamiccontent.org）経由の QuranEnc による英語・インドネシア語（Kemenag 版含む）・日本語翻訳。ホームには「今日の節」を表示し、「最後に読んだ箇所」は閲覧ページのみ、ブックマークは専用ページのみに。各節でコピー・共有・ブックマーク・修正提案（QuranEnc へ直接送信）が可能です。スーラ検索、節への移動、設定ページ（ウェブ文字とクルアーン節のフォントサイズ分離、アプリのインストールボタン付き）、モバイル下部のフローティングナビ、.ldquran による全データのバックアップと復元、概要ページのサイト改善フォーム、この更新履歴ページも追加しました。ページは最適化されたサーバー描画（SSR）になり、アプリを再ビルドせずに翻訳データを更新でき、読み込みも高速です。",
    },
  },
  {
    id: "installable-offline",
    version: "0.7",
    date: "2026-01-20",
    tag: "feature",
    title: {
      en: "Install & read offline",
      id: "Bisa dipasang & dibaca offline",
      ja: "インストールしてオフラインで読む",
    },
    description: {
      en: "The app can now be installed on your device and opened offline.",
      id: "Aplikasi kini bisa dipasang di perangkat dan dibuka saat offline.",
      ja: "アプリを端末にインストールでき、オフラインでも開けます。",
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
      en: "Font size control & page navigation",
      id: "Ukuran font & navigasi halaman",
      ja: "フォントサイズとページ移動",
    },
    description: {
      en: "Added a font size control and page navigation for the surah list.",
      id: "Menambahkan pengatur ukuran font dan navigasi halaman untuk daftar surat.",
      ja: "フォントサイズ調整と、スーラ一覧のページ移動を追加しました。",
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
