// Data server untuk endpoint paket offline (/api/offline/*). SERVER-ONLY:
// mengimpor data teks besar & fungsi API ter-cache. Endpoint ini adalah
// satu-satunya jalan browser mendapat JSON paket; responsnya disimpan
// client di Cache Storage hanya saat pengguna menekan tombol unduh.

import {
  getOfflineSurahMetas,
  getOfflineTranslationPack,
  getTranslations,
} from "@/lib/quran/api";
import { getAllAyatText } from "@/lib/quran/quran-text";
import { QURAN_TEXT_IDS } from "@/lib/quran/text-choice";
import { getAllTajwidSegments } from "@/lib/quran/tajwid";
import {
  APP_VERSION,
  hashJson,
  BASE_PACK_ID,
  textPackId,
  translationPackId,
  type OfflineManifest,
  type OfflineManifestPack,
  type OfflineMetaPayload,
} from "./packs";

function byteLength(value: unknown): number {
  return new TextEncoder().encode(JSON.stringify(value)).length;
}

/** Payload meta (daftar sura + pilihan terjemahan) untuk render client. */
export async function getOfflineMeta(): Promise<OfflineMetaPayload> {
  const [surah, translations] = await Promise.all([
    getOfflineSurahMetas(),
    getTranslations(),
  ]);
  return { surah, translations };
}

/** Manifest paket: versi & ukuran tiap paket JSON. Ukuran paket dasar
 *  (halaman + JS/CSS/font) tidak diketahui di server — `null`, ukuran
 *  pastinya dicatat client dari byte yang benar-benar diunduh. */
export async function getOfflineManifest(): Promise<OfflineManifest> {
  const translations = await getTranslations();

  const packs: OfflineManifestPack[] = [
    { id: BASE_PACK_ID, kind: "base", bytes: null },
  ];

  for (const textId of QURAN_TEXT_IDS) {
    const textData = getAllAyatText(textId);
    packs.push({
      id: textPackId(textId),
      kind: "text",
      textId,
      bytes: byteLength(textData),
      hash: hashJson(textData),
    });
  }

  // Ukuran terjemahan dihitung dari paketnya sendiri (ter-cache mingguan
  // lewat getSuraTranslation), tanpa mengirim seluruh isinya di manifest.
  // Sekuensial per kunci terjemahan (bukan Promise.all 7 kunci):
  // bersama chunking di getOfflineTranslationPack, jumlah request
  // paralel ke QuranEnc tetap kecil saat prerender build.
  for (const translation of translations) {
    const pack = await getOfflineTranslationPack(translation.key);
    packs.push({
      id: translationPackId(translation.key),
      kind: "translation",
      translationKey: translation.key,
      languageIsoCode: translation.languageIsoCode,
      title: translation.title,
      bytes: byteLength(pack),
      hash: hashJson(pack),
    } satisfies OfflineManifestPack);
  }

  return { version: APP_VERSION, packs };
}

/** Ukuran komponen JSON paket dasar (meta + tajwid) untuk estimasi awal. */
export function getBaseJsonBytes(meta: OfflineMetaPayload): number {
  return byteLength(meta) + byteLength(getAllTajwidSegments());
}
