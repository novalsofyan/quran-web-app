import { cacheLife } from "next/cache";
import { getJumlahAyat } from "./uthmani";
import { getAyatText, getJumlahAyatForText } from "./quran-text";
import { QURAN_TEXT_IDS } from "./text-choice";
import type { QuranTextId } from "./text-choice";
import { SUPPORTED_LANGUAGES, type TranslationOption } from "./translation";
import { DEFAULT_TRANSLATION_BY_LOCALE } from "@/lib/i18n/dictionaries";
import type {
  AyaTranslationResponse,
  AyatView,
  SuraNames,
  SuraTranslationResponse,
  SuratDetailView,
  SuratListItem,
  TranslationAya,
  TranslationListResponse,
} from "./types";

// Sumber dokumentasi: portal pengembang Islamic Content
// https://dev.islamiccontent.org/ (docs: https://dev.islamiccontent.org/docs).
// Layanan yang dipakai dari portal itu adalah QuranEnc (Encyclopedia of the
// Noble Qur'an): https://quranenc.com/en/home/api + openapi.json/llms.txt
// (tanpa auth/sign-up, CORS terbuka).
// PENTING: dev.islamiccontent.org hanya portal dokumentasi, BUKAN host API —
// `https://dev.islamiccontent.org/api/v1/...` = 404 (terverifikasi 2026-12-27).
// Base API yang benar tetap quranenc.com sesuai listing di portal tersebut.
// Hanya boleh di-import dari Server Component / generate* functions.
const API_BASE = "https://quranenc.com/api/v1";

/**
 * Fetch dengan retry untuk kegagalan jaringan sementara & 5xx (backoff
 * eksponensial). Build Vercel pernah gagal `fetch failed` saat ratusan
 * request prerender berjalan paralel ke QuranEnc — retry + pembatasan
 * konkurensi pemanggilnya membuat build jauh lebih tahan.
 */
async function fetchWithRetry(url: string, attempts = 3): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      const res = await fetch(url);
      if (res.status >= 500 && attempt < attempts - 1) {
        await new Promise((resolve) =>
          setTimeout(resolve, 300 * 2 ** attempt),
        );
        continue;
      }
      return res;
    } catch (error) {
      lastError = error;
      if (attempt === attempts - 1) throw error;
      await new Promise((resolve) =>
        setTimeout(resolve, 300 * 2 ** attempt),
      );
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error(`Gagal fetch ${url}`);
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetchWithRetry(url);
  if (!res.ok) throw new Error(`Gagal fetch ${url}: HTTP ${res.status}`);
  return (await res.json()) as T;
}

/** Nama 114 sura yang dilokalisasi, misal `isoCode` "id" atau "ar". */
export async function getSuraNames(isoCode: "id" | "ar"): Promise<SuraNames> {
  "use cache";
  cacheLife("weeks");

  return fetchJson<SuraNames>(
    `${API_BASE}/translations/sowar_names?iso_code=${isoCode}`,
  );
}

/**
 * Daftar terjemahan yang didukung aplikasi: hanya Indonesia dan Jepang,
 * di-fetch dari endpoint per-bahasa QuranEnc (`/translations/list/{iso}`,
 * layanan QuranEnc di portal https://dev.islamiccontent.org/).
 */
export async function getTranslations(): Promise<TranslationOption[]> {
  "use cache";
  cacheLife("weeks");

  const lists = await Promise.all(
    SUPPORTED_LANGUAGES.map((language) =>
      fetchJson<TranslationListResponse>(
        `${API_BASE}/translations/list/${language.isoCode}`,
      ),
    ),
  );

  return lists.flatMap((body) =>
    body.translations.map((item) => ({
      key: item.key,
      title: item.title,
      languageIsoCode: item.language_iso_code,
      direction: item.direction === "rtl" ? "rtl" : "ltr" as const,
    })),
  );
}

/** Seluruh ayat terjemahan satu sura, atau `null` bila API menjawab 404. */
export async function getSuraTranslation(
  translationKey: string,
  nomorSurat: number,
): Promise<TranslationAya[] | null> {
  "use cache";
  cacheLife("weeks");

  const url = `${API_BASE}/translation/sura/${translationKey}/${nomorSurat}`;
  const res = await fetchWithRetry(url);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Gagal fetch ${url}: HTTP ${res.status}`);

  const body = (await res.json()) as SuraTranslationResponse;
  return body.result;
}

/** Satu ayat terjemahan (untuk "Ayat Hari Ini"), atau `null` bila 404. */
export async function getAyaTranslation(
  translationKey: string,
  nomorSurat: number,
  nomorAyat: number,
): Promise<TranslationAya | null> {
  "use cache";
  cacheLife("weeks");

  const url = `${API_BASE}/translation/aya/${translationKey}/${nomorSurat}/${nomorAyat}`;
  const res = await fetchWithRetry(url);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Gagal fetch ${url}: HTTP ${res.status}`);

  const body = (await res.json()) as AyaTranslationResponse;
  return body.result;
}

async function getSurahMetas(): Promise<
  Pick<SuratListItem, "nomor" | "namaLatin" | "namaArab" | "jumlahAyat">[]
> {
  const [namaLatin, namaArab] = await Promise.all([
    getSuraNames("id"),
    getSuraNames("ar"),
  ]);

  return Array.from({ length: 114 }, (_, i) => {
    const nomor = i + 1;
    return {
      nomor,
      namaLatin: namaLatin[String(nomor)] ?? `Sura ${nomor}`,
      namaArab: namaArab[String(nomor)] ?? "",
      jumlahAyat: getJumlahAyat(nomor),
    };
  });
}

/** Daftar 114 sura: nama Latin (id) + nama Arab (ar) + jumlah ayat dari CSV. */
export async function getSuratList(): Promise<SuratListItem[]> {
  return getSurahMetas();
}

export interface OfflineSurahMetaRow {
  nomor: number;
  namaLatin: string;
  namaArab: string;
  jumlahAyatByText: Record<QuranTextId, number>;
}

/**
 * Meta 114 sura untuk daftar & render client (termasuk offline): jumlah
 * ayat per jenis teks, agar daftar/paginasi/juz bisa dihitung di client
 * untuk teks mana pun yang dipilih pengguna.
 */
export async function getOfflineSurahMetas(): Promise<OfflineSurahMetaRow[]> {
  const metas = await getSurahMetas();
  return metas.map((meta) => ({
    nomor: meta.nomor,
    namaLatin: meta.namaLatin,
    namaArab: meta.namaArab,
    jumlahAyatByText: Object.fromEntries(
      QURAN_TEXT_IDS.map((textId) => [
        textId,
        getJumlahAyatForText(textId, meta.nomor),
      ]),
    ) as Record<QuranTextId, number>,
  }));
}

/**
 * Seluruh terjemahan satu kunci sebagai paket offline JSON yang ringkas:
 * per sura (indeks 0 = sura 1) array [terjemahan, catatan kaki] per ayat.
 */
export async function getOfflineTranslationPack(
  translationKey: string,
): Promise<Array<Array<[string, string]>>> {
  "use cache";
  cacheLife("weeks");

  // Batasi konkurensi (jangan 114 fetch sekaligus): build di mesin
  // kecil (mis. Vercel 1 worker) pernah gagal `fetch failed` karena
  // ratusan request paralel ke QuranEnc.
  const CHUNK_SIZE = 8;
  const perSurah: Array<Awaited<ReturnType<typeof getSuraTranslation>>> = [];
  for (let start = 0; start < 114; start += CHUNK_SIZE) {
    const chunk = await Promise.all(
      Array.from(
        { length: Math.min(CHUNK_SIZE, 114 - start) },
        (_, i) => getSuraTranslation(translationKey, start + i + 1),
      ),
    );
    perSurah.push(...chunk);
  }
  return perSurah.map((rows) =>
    (rows ?? []).map(
      (row) => [row.translation, row.footnotes] as [string, string],
    ),
  );
}

/**
 * Detail satu sura: teks Arab Uthmani dari Quran_text.csv (pasangan
 * font Hafs_20) digabung terjemahan & footnote Indonesia per-ayat
 * dari QuranEnc berdasarkan nomor ayat (layanan di dev.islamiccontent.org).
 */
export async function getSuratDetail(
  nomorSurat: number,
  translationKey: string = DEFAULT_TRANSLATION_BY_LOCALE.en,
  textId: QuranTextId = "uthmani",
): Promise<SuratDetailView | null> {
  const [terjemahan, metas] = await Promise.all([
    getSuraTranslation(translationKey, nomorSurat),
    getSurahMetas(),
  ]);
  if (!terjemahan) return null;

  const meta = metas[nomorSurat - 1];
  if (!meta) return null;

  const ayat: AyatView[] = terjemahan
    .map((row) => {
      const nomorAyat = Number.parseInt(row.aya, 10);
      return {
        nomorAyat,
        teksArab: getAyatText(textId, nomorSurat, nomorAyat) ?? row.arabic_text,
        teksIndonesia: row.translation,
        footnotes: row.footnotes,
      };
    })
    .sort((a, b) => a.nomorAyat - b.nomorAyat);

  return { ...meta, ayat };
}
