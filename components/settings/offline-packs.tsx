"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { dictionaries, LOCALES } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/client";
import { readSettings, subscribeSettings } from "@/lib/settings";
import {
  resolveTranslationKey,
  TRANSLATION_LABELS_BY_LOCALE,
  type TranslationOption,
} from "@/lib/quran/translation";
import { parseQuranTextId, type QuranTextId } from "@/lib/quran/text-choice";
import {
  APP_VERSION,
  BASE_PACK_ID,
  BASE_PAGE_URLS,
  PACK_DOWNLOAD_HEADER,
  extractAssetUrls,
  extractCssAssetUrls,
  formatBytes,
  fnv1aHash,
  isPackOutdated,
  OFFLINE_MANIFEST_EVENT,
  offlineManifestUrl,
  offlineMetaUrl,
  offlineTajwidUrl,
  offlineTextUrl,
  offlineTranslationUrl,
  packCacheName,
  packCachePrefix,
  packSentinelUrl,
  packStagingCacheName,
  readLastManifest,
  readOfflinePacksState,
  recordPackInstalled,
  removePackRecord,
  saveLastManifest,
  textPackId,
  translationPackId,
  type OfflineManifest,
  type OfflineManifestPack,
} from "@/lib/offline/packs";
import {
  useIsStandalonePwa,
  useOfflinePacksState,
  useOnline,
} from "@/lib/offline/client";
import { clearOfflineJsonCache } from "@/lib/offline/local-cache";

interface PackRuntime {
  status: "idle" | "downloading" | "error";
  doneFiles: number;
  totalFiles: number;
  doneBytes: number;
  percent: number;
}

const IDLE_RUNTIME: PackRuntime = {
  status: "idle",
  doneFiles: 0,
  totalFiles: 0,
  doneBytes: 0,
  percent: 0,
};

function getTextIdSnapshot(): QuranTextId {
  return parseQuranTextId(readSettings().quranTextId);
}

async function fetchPackFile(
  staging: Cache,
  url: string,
  signal: AbortSignal,
  needText: boolean,
): Promise<{ bytes: number; text: string; buffer: ArrayBuffer }> {
  // Aset statis berversi hash yang sudah ada di cache mana pun (shell/
  // paket lain) tidak diunduh ulang — cukup disalin ke staging.
  if (url.startsWith("/_next/static/")) {
    try {
      const hit = await caches.match(url, { ignoreSearch: true });
      if (hit) {
        const buffer = await hit.clone().arrayBuffer();
        await staging.put(
          url,
          new Response(buffer, {
            status: 200,
            headers: {
              "Content-Type":
                hit.headers.get("Content-Type") ?? "application/octet-stream",
            },
          }),
        );
        return {
          bytes: buffer.byteLength,
          text: needText ? new TextDecoder().decode(buffer) : "",
          buffer,
        };
      }
    } catch {
      // Lanjut ke jaringan.
    }
  }  const response = await fetch(url, {
    signal,
    cache: "no-store",
    headers: { [PACK_DOWNLOAD_HEADER]: "1" },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status} ${url}`);
  const buffer = await response.arrayBuffer();
  await staging.put(
    url,
    new Response(buffer, {
      status: 200,
      headers: { "Content-Type": response.headers.get("Content-Type") ?? "application/octet-stream" },
    }),
  );
  return {
    bytes: buffer.byteLength,
    text: needText ? new TextDecoder().decode(buffer) : "",
    buffer,
  };
}

/** Promosikan staging ke cache final, lalu hapus cache versi lama paket ini. */
async function promoteStagingCache(
  packId: string,
  version: string,
  stagingName: string,
): Promise<void> {
  const targetName = packCacheName(packId, version);
  const staging = await caches.open(stagingName);
  const target = await caches.open(targetName);
  for (const request of await staging.keys()) {
    const response = await staging.match(request);
    if (response) await target.put(request, response.clone());
  }
  await caches.delete(stagingName);
  // Cache lama baru dihapus sekarang — setelah unduhan baru lengkap.
  const prefix = packCachePrefix(packId);
  for (const name of await caches.keys()) {
    if (
      name.startsWith(prefix) &&
      name !== targetName &&
      !name.includes("-staging-")
    ) {
      await caches.delete(name);
    }
  }
}

const buttonClassName =
  "rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50";

export default function OfflinePacks({
  translations,
  initialTranslationKey,
}: {
  translations: TranslationOption[];
  initialTranslationKey: string;
}) {
  const standalone = useIsStandalonePwa();
  const locale = useLocale();
  const strings = dictionaries[locale];
  const online = useOnline();
  const packsState = useOfflinePacksState();

  const textId = useSyncExternalStore(
    subscribeSettings,
    getTextIdSnapshot,
    () => parseQuranTextId(undefined),
  );

  const activeTranslationKey = resolveTranslationKey(
    translations,
    locale,
    initialTranslationKey || undefined,
  );

  const [manifest, setManifest] = useState<OfflineManifest | null>(null);
  const [runtime, setRuntime] = useState<Record<string, PackRuntime>>({});
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [controller, setController] = useState<AbortController | null>(null);
  const verifiedRef = useRef(false);

  // Muat manifest (online: segar + simpan untuk offline; offline: cache lokal).
  useEffect(() => {
    if (!standalone) return;
    let cancelled = false;
    void (async () => {
      if (online) {
        try {
          const res = await fetch(offlineManifestUrl(), { cache: "no-store" });
          if (res.ok) {
            const data = (await res.json()) as OfflineManifest;
            saveLastManifest(data);
            if (!cancelled) setManifest(data);
            return;
          }
        } catch {
          // jatuh ke manifest terakhir
        }
      }
      if (!cancelled) setManifest(readLastManifest());
    })();
    return () => {
      cancelled = true;
    };
  }, [standalone, online]);

  // Manifest diperbarui komponen pemeriksaan global (app dibuka /
  // kembali online) — ikuti agar status usang selalu mutakhir.
  useEffect(() => {
    if (!standalone) return;
    const onManifest = () => setManifest(readLastManifest());
    window.addEventListener(OFFLINE_MANIFEST_EVENT, onManifest);
    return () => window.removeEventListener(OFFLINE_MANIFEST_EVENT, onManifest);
  }, [standalone]);

  // Verifikasi catatan paket terhadap Cache Storage; yang hilang dibuang.
  useEffect(() => {
    if (!standalone || verifiedRef.current || typeof caches === "undefined") return;
    verifiedRef.current = true;
    void (async () => {
      for (const [packId, record] of Object.entries(
        packsState.packs,
      )) {
        try {
          // Catatan bundel dasar: data fisik ada di cache paket dasar.
          const baseRecord = packsState.packs[BASE_PACK_ID];
          const cacheName = record.viaBase
            ? baseRecord
              ? packCacheName(BASE_PACK_ID, baseRecord.version)
              : packCacheName(packId, record.version)
            : packCacheName(packId, record.version);
          const cache = await caches.open(cacheName);
          const hit = await cache.match(packSentinelUrl(packId), {
            ignoreSearch: true,
          });
          if (!hit) removePackRecord(packId);
        } catch {
          // Cache Storage tidak tersedia: catatan dibiarkan.
        }
      }
    });
    // Hanya sekali saat mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [standalone]);

  const downloadPack = useCallback(
    async (pack: OfflineManifestPack, signal: AbortSignal): Promise<number> => {
      if (typeof caches === "undefined") throw new Error("Cache Storage unavailable");
      try {
        await navigator.storage?.persist();
      } catch {
        // Penyimpanan persisten ditolak browser: unduhan tetap jalan.
      }

      const manifestVersion = manifest?.version ?? APP_VERSION;
      // Versi paket data = hash isinya; paket dasar memakai versi aplikasi.
      const recordVersion =
        pack.kind === "base" ? manifestVersion : (pack.hash ?? manifestVersion);
      const stagingName = packStagingCacheName(pack.id, recordVersion);
      await caches.delete(stagingName);
      const staging = await caches.open(stagingName);

      let doneFiles = 0;
      let doneBytes = 0;
      const fileInfo = new Map<string, { bytes: number; hash: string }>();
      const report = () =>
        setRuntime((current) => {
          const computed =
            queue.length > 0 ? Math.round((doneFiles / queue.length) * 100) : 0;
          // Persen tidak pernah mundur (total bisa tumbuh saat aset
          // ditemukan di tengah jalan).
          const percent = Math.max(current[pack.id]?.percent ?? 0, computed);
          return {
            ...current,
            [pack.id]: {
              status: "downloading",
              doneFiles,
              totalFiles: queue.length,
              doneBytes,
              percent,
            },
          };
        });

      const queue: string[] = [];
      const queued = new Set<string>();
      const enqueue = (url: string) => {
        if (!queued.has(url)) {
          queued.add(url);
          queue.push(url);
        }
      };

      if (pack.kind === "base") {
        for (const url of BASE_PAGE_URLS) enqueue(url);
        enqueue(offlineManifestUrl());
        enqueue(offlineMetaUrl());
        enqueue(offlineTajwidUrl());
        enqueue(offlineTextUrl(textId));
        enqueue(offlineTranslationUrl(activeTranslationKey));
      } else if (pack.kind === "text" && pack.textId) {
        enqueue(offlineTextUrl(pack.textId));
      } else if (pack.kind === "translation" && pack.translationKey) {
        enqueue(offlineTranslationUrl(pack.translationKey));
      }

      const processOne = async (url: string) => {
        const isPage = BASE_PAGE_URLS.includes(url);
        const isCss = url.includes(".css");
        const { bytes, text, buffer } = await fetchPackFile(
          staging,
          url,
          signal,
          isPage || isCss,
        );
        if (
          url.startsWith("/api/offline/text/") ||
          url.startsWith("/api/offline/translation/")
        ) {
          fileInfo.set(url, {
            bytes,
            hash: fnv1aHash(new Uint8Array(buffer)),
          });
        }
        doneFiles++;
        doneBytes += bytes;
        if (isPage) {
          for (const asset of extractAssetUrls(text)) enqueue(asset);
        }
        if (isCss) {
          for (const asset of extractCssAssetUrls(text)) enqueue(asset);
        }
        report();
      };

      try {
        // Paralel maks. 6 request.
        const CONCURRENCY = 6;
        let cursor = 0;
        const worker = async () => {
          while (cursor < queue.length) {
            if (signal.aborted) throw new DOMException("Aborted", "AbortError");
            const url = queue[cursor++];
            await processOne(url);
          }
        };
        await Promise.all(
          Array.from(
            { length: Math.max(1, Math.min(CONCURRENCY, queue.length)) },
            () => worker(),
          ),
        );
      } catch (error) {
        await caches.delete(stagingName);
        throw error;
      }

      await promoteStagingCache(pack.id, recordVersion, stagingName);
      clearOfflineJsonCache();
      const downloadedAt = new Date().toISOString();
      recordPackInstalled(pack.id, {
        version: recordVersion,
        bytes: doneBytes,
        downloadedAt,
        ...(pack.kind === "base"
          ? { textId, translationKey: activeTranslationKey }
          : {}),
      });
      // Teks/terjemahan aktif dari paket dasar dicatat sebagai terunduh
      // (datanya ada di cache paket dasar), kecuali sudah ada catatan
      // mandiri yang masih mutakhir.
      if (pack.kind === "base") {
        const bundled = [
          {
            id: textPackId(textId),
            url: offlineTextUrl(textId),
          },
          {
            id: translationPackId(activeTranslationKey),
            url: offlineTranslationUrl(activeTranslationKey),
          },
        ];
        for (const item of bundled) {
          const info = fileInfo.get(item.url);
          if (!info) continue;
          const existing = readOfflinePacksState().packs[item.id];
          const manifestPack = manifest?.packs.find(
            (candidate) => candidate.id === item.id,
          );
          if (
            existing &&
            !isPackOutdated(existing, {
              manifestVersion,
              packHash: manifestPack?.hash ?? info.hash,
            })
          ) {
            continue;
          }
          recordPackInstalled(item.id, {
            version: info.hash,
            bytes: info.bytes,
            downloadedAt,
            viaBase: true,
          });
        }
      }
      return doneBytes;
    },
    [manifest, textId, activeTranslationKey],
  );

  const startDownload = async (packs: OfflineManifestPack[]) => {
    if (!manifest || packs.length === 0) return;
    const controller = new AbortController();
    setController(controller);
    setDownloadingId(packs[0].id);
    for (const pack of packs) {
      if (controller.signal.aborted) break;
      setDownloadingId(pack.id);
      setRuntime((current) => ({
        ...current,
        [pack.id]: { status: "downloading", doneFiles: 0, totalFiles: 0, doneBytes: 0, percent: 0 },
      }));
      try {
        await downloadPack(pack, controller.signal);
        setRuntime((current) => ({
          ...current,
          [pack.id]: { ...IDLE_RUNTIME },
        }));
      } catch (error) {
        const aborted =
          error instanceof DOMException && error.name === "AbortError";
        setRuntime((current) => ({
          ...current,
          [pack.id]: {
            status: aborted ? "idle" : "error",
            doneFiles: 0,
            totalFiles: 0,
            doneBytes: 0,
            percent: 0,
          },
        }));
        if (aborted) break;
      }
    }
    setController(null);
    setDownloadingId(null);
  };

  const cancelDownload = () => {
    controller?.abort();
  };

  const deletePack = async (packId: string) => {
    if (typeof caches !== "undefined") {
      const prefix = packCachePrefix(packId);
      for (const name of await caches.keys()) {
        if (name.startsWith(prefix) && !name.includes("-staging-")) {
          await caches.delete(name);
        }
      }
      // Paket teks/terjemahan yang tercatat dari bundel paket dasar:
      // datanya ada di cache paket dasar — hapus entri URL-nya di sana.
      if (
        packId.startsWith("text:") ||
        packId.startsWith("translation:")
      ) {
        const url = packSentinelUrl(packId);
        const basePrefix = packCachePrefix(BASE_PACK_ID);
        for (const name of await caches.keys()) {
          if (
            name.startsWith(basePrefix) &&
            !name.includes("-staging-")
          ) {
            const baseCache = await caches.open(name);
            await baseCache.delete(url, { ignoreSearch: true });
          }
        }
      }
    }
    removePackRecord(packId);
    clearOfflineJsonCache();
  };

  if (!standalone) return null;

  const manifestVersion = manifest?.version ?? null;
  const packs = manifest?.packs ?? [];
  const basePack = packs.find((pack) => pack.kind === "base");
  const optionalPacks = packs.filter((pack) => pack.kind !== "base");
  // Paket opsional dikelompokkan & terlipat secara default: teks
  // Al-Qur'an, terjemahan (per bahasa UI), dan lainnya bila ada.
  const textPacks = optionalPacks.filter((pack) => pack.kind === "text");
  const translationPacks = optionalPacks.filter(
    (pack) => pack.kind === "translation",
  );
  const otherPacks = optionalPacks.filter(
    (pack) => pack.kind !== "text" && pack.kind !== "translation",
  );
  const translationLanguageGroups = [
    ...new Set(translationPacks.map((pack) => pack.languageIsoCode ?? "")),
  ].map((code) => ({
    code,
    label: LOCALES.find((item) => item.code === code)?.label ?? code,
    packs: translationPacks.filter(
      (pack) => (pack.languageIsoCode ?? "") === code,
    ),
  }));
  const isOutdatedPack = (pack: OfflineManifestPack): boolean =>
    manifestVersion !== null &&
    isPackOutdated(packsState.packs[pack.id], {
      manifestVersion,
      packHash: pack.hash,
    });
  const neededPacks = packs.filter(
    (pack) => !packsState.packs[pack.id] || isOutdatedPack(pack),
  );
  const outdatedPacks = packs.filter((pack) => isOutdatedPack(pack));

  const baseEstimateBytes = (() => {
    const textBytes =
      packs.find((pack) => pack.id === textPackId(textId))?.bytes ?? 0;
    const transBytes =
      packs.find((pack) => pack.id === translationPackId(activeTranslationKey))?.bytes ?? 0;
    return textBytes + transBytes;
  })();

  const packTitle = (pack: OfflineManifestPack): string => {
    if (pack.kind === "base") return strings.offlinePackBaseTitle;
    if (pack.kind === "text" && pack.textId) {
      return pack.textId === "uthmani"
        ? strings.quranTextUthmani
        : pack.textId === "msi"
          ? strings.quranTextMsi
          : strings.quranTextIndopak;
    }
    if (pack.translationKey) {
      return (
        TRANSLATION_LABELS_BY_LOCALE[locale][pack.translationKey] ??
        pack.title ??
        pack.translationKey
      );
    }
    return pack.id;
  };

  const packSizeLabel = (pack: OfflineManifestPack): string => {
    const record = packsState.packs[pack.id];
    if (record) return formatBytes(record.bytes, locale);
    if (pack.bytes !== null) return formatBytes(pack.bytes, locale);
    if (pack.kind === "base" && baseEstimateBytes > 0) {
      return `≈ ${formatBytes(baseEstimateBytes, locale)}`;
    }
    return "—";
  };

  const renderPackRow = (pack: OfflineManifestPack) => {
    const record = packsState.packs[pack.id];
    const outdated = isOutdatedPack(pack);
    const packRuntime = runtime[pack.id] ?? IDLE_RUNTIME;
    const downloading = downloadingId === pack.id;
    const percent = packRuntime.percent;
    const inUse =
      (pack.kind === "text" && pack.textId === textId) ||
      (pack.kind === "translation" &&
        pack.translationKey === activeTranslationKey);
    const bundledInBase =
      !record &&
      ((pack.kind === "text" &&
        packsState.packs[BASE_PACK_ID]?.textId === pack.textId) ||
        (pack.kind === "translation" &&
          packsState.packs[BASE_PACK_ID]?.translationKey ===
            pack.translationKey));

    const statusLabel = downloading
      ? `${percent}%`
      : packRuntime.status === "error"
        ? strings.offlinePackError
        : outdated
          ? pack.kind === "base"
            ? `${strings.offlinePackOutdated} (v${record?.version} → v${manifestVersion})`
            : strings.offlinePackOutdated
          : record
            ? pack.kind === "base"
              ? `${strings.offlinePackInstalled} (v${record.version})`
              : strings.offlinePackInstalled
            : bundledInBase
              ? strings.offlinePackActiveNote
              : strings.offlinePackNotDownloaded;

    return (
      <li
        key={pack.id}
        className="rounded-2xl border border-green-900/10 bg-green-50/60 p-4 dark:border-white/10 dark:bg-neutral-800/60"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-green-950 dark:text-white">
              {packTitle(pack)}
            </p>
            <p className="mt-0.5 text-xs text-neutral-600 dark:text-neutral-300">
              {pack.kind === "base" ? strings.offlinePackBaseDesc : packSizeLabel(pack)}
              {pack.kind === "base" && record ? ` · ${packSizeLabel(pack)}` : ""}
            </p>
            <p className="mt-1 text-xs font-medium text-green-800 dark:text-green-300">
              {statusLabel}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {downloading ? (
              <button
                type="button"
                onClick={cancelDownload}
                className={`${buttonClassName} bg-red-700 text-white hover:bg-red-800`}
              >
                {strings.offlinePackCancel}
              </button>
            ) : packRuntime.status === "error" ? (
              <button
                type="button"
                disabled={!online || downloadingId !== null}
                onClick={() => void startDownload([pack])}
                className={`${buttonClassName} bg-green-700 text-white hover:bg-green-800`}
              >
                {strings.offlinePackRetry}
              </button>
            ) : outdated ? (
              <button
                type="button"
                disabled={!online || downloadingId !== null}
                onClick={() => void startDownload([pack])}
                className={`${buttonClassName} bg-green-700 text-white hover:bg-green-800`}
              >
                {strings.offlinePackUpdate}
              </button>
            ) : record ? (
              <button
                type="button"
                disabled={downloadingId !== null || inUse}
                title={inUse ? strings.offlinePackInUse : undefined}
                onClick={() => void deletePack(pack.id)}
                className={`${buttonClassName} bg-white text-red-700 ring-1 ring-red-700/30 hover:bg-red-50 dark:bg-neutral-900 dark:hover:bg-neutral-800`}
              >
                {strings.offlinePackDelete}
              </button>
            ) : (
              <button
                type="button"
                disabled={!online || downloadingId !== null}
                onClick={() => void startDownload([pack])}
                className={`${buttonClassName} bg-green-700 text-white hover:bg-green-800`}
              >
                {strings.offlinePackDownload}
              </button>
            )}
          </div>
        </div>
        {downloading && (
          <div
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={strings.offlinePackDownloading}
            className="mt-3 h-2 overflow-hidden rounded-full bg-green-900/10 dark:bg-white/10"
          >
            <div
              className="h-full rounded-full bg-green-700 transition-[width] duration-200 ease-linear dark:bg-green-400"
              style={{ width: `${percent}%` }}
            />
          </div>
        )}
      </li>
    );
  };

  const installedCountLabel = (groupPacks: OfflineManifestPack[]): string => {
    const installed = groupPacks.filter(
      (pack) => packsState.packs[pack.id] && !isOutdatedPack(pack),
    ).length;
    return `${installed}/${groupPacks.length}`;
  };

  // Grup paket opsional: <details> tertutup secara default (pola sama
  // dengan legenda tajwid), ringkas berisi judul grup + jumlah terpasang.
  const renderPackGroup = (
    title: string,
    groupPacks: OfflineManifestPack[],
    children?: React.ReactNode,
  ) => (
    <details
      key={title}
      className="group rounded-2xl border border-green-900/10 bg-white p-4 dark:border-white/10 dark:bg-neutral-900"
    >
      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 [&::-webkit-details-marker]:hidden">
        <span className="text-sm font-bold tracking-wide text-green-950 uppercase dark:text-white">
          {title}
        </span>
        <span className="flex items-center gap-2">
          <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-800 ring-1 ring-green-700/15 dark:bg-green-950 dark:text-green-300 dark:ring-white/10">
            {installedCountLabel(groupPacks)}
          </span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4 text-green-800 transition-transform duration-300 group-open:rotate-180 dark:text-green-300"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>
      </summary>
      <div className="mt-3">
        {children ?? (
          <ul className="space-y-3">
            {groupPacks.map((pack) => renderPackRow(pack))}
          </ul>
        )}
      </div>
    </details>
  );

  return (
    <section
      id="offline-packs"
      aria-label={strings.offlinePacksTitle}
      className="animate-fade-up scroll-mt-28 rounded-3xl border border-green-900/10 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-neutral-900"
      style={{ animationDelay: "190ms" }}
    >
      <h2 className="text-lg font-bold tracking-tight text-green-950 dark:text-white">
        {strings.offlinePacksTitle}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
        {strings.offlinePacksDesc}
      </p>
      {!online && (
        <p
          role="alert"
          className="mt-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-100"
        >
          {strings.needsInternet}
        </p>
      )}

      {!manifest ? (
        <p className="mt-4 text-sm text-neutral-500 dark:text-neutral-400" aria-busy="true">
          {strings.loadingSurah}
        </p>
      ) : (
        <div className="mt-5 space-y-5">
          <ul className="space-y-3">{basePack && renderPackRow(basePack)}</ul>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-bold tracking-wide text-green-950 uppercase dark:text-white">
                {strings.quranTextLabel} & {strings.translationLanguage}
              </h3>
              <span className="flex flex-wrap items-center gap-2">
                {outdatedPacks.length > 0 && (
                  <button
                    type="button"
                    disabled={!online || downloadingId !== null}
                    onClick={() => void startDownload(outdatedPacks)}
                    className={`${buttonClassName} bg-amber-600 text-white hover:bg-amber-700`}
                  >
                    {strings.offlinePackUpdateAll} ({outdatedPacks.length})
                  </button>
                )}
                <button
                  type="button"
                  disabled={!online || downloadingId !== null || neededPacks.length === 0}
                  onClick={() => void startDownload(neededPacks)}
                  className={`${buttonClassName} bg-green-700 text-white hover:bg-green-800`}
                >
                  {strings.offlinePackDownloadAll}
                </button>
              </span>
            </div>
            <div className="mt-3 space-y-3">
              {textPacks.length > 0 &&
                renderPackGroup(strings.quranTextLabel, textPacks)}
              {translationPacks.length > 0 &&
                renderPackGroup(
                  strings.translationLanguage,
                  translationPacks,
                  <div className="space-y-4">
                    {translationLanguageGroups.map((group) => (
                      <div key={group.code || "other"}>
                        <h4 className="text-xs font-bold tracking-widest text-green-800 uppercase dark:text-green-300">
                          {group.label}
                        </h4>
                        <ul className="mt-2 space-y-3">
                          {group.packs.map((pack) => renderPackRow(pack))}
                        </ul>
                      </div>
                    ))}
                  </div>,
                )}
              {otherPacks.length > 0 &&
                renderPackGroup(strings.offlinePackGroupOther, otherPacks)}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
