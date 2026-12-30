import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  APP_VERSION,
  BASE_PAGE_URLS,
  compareVersions,
  extractAssetUrls,
  extractCssAssetUrls,
  fnv1aHash,
  formatBytes,
  hashJson,
  getAvailableTextIds,
  getAvailableTranslationKeys,
  getOutdatedPackIds,
  hasActiveOfflinePair,
  hasOutdatedOfflinePacks,
  isAppUpdateAvailable,
  isPackOutdated,
  offlineTextUrl,
  offlineTranslationUrl,
  packCacheName,
  packCachePrefix,
  packStagingCacheName,
  textPackId,
  translationPackId,
  type OfflinePacksState,
} from "./packs";

describe("paket offline", () => {
  it("cache names are versioned per pack and staging is distinct", () => {
    assert.equal(
      packCacheName(textPackId("uthmani"), "1.2.3"),
      "quran-pack-text-uthmani-1.2.3",
    );
    assert.equal(
      packStagingCacheName(translationPackId("english_saheeh"), "1.2.3"),
      "quran-pack-translation-english-saheeh-staging-1.2.3",
    );
    assert.ok(
      packCacheName("base", "1.2.3").startsWith(packCachePrefix("base")),
    );
  });

  it("compares versions numerically per segment", () => {
    assert.ok(compareVersions("1.2.1", "1.2.0") > 0);
    assert.ok(compareVersions("1.10.0", "1.2.9") > 0);
    assert.equal(compareVersions(APP_VERSION, "1.2.5"), 0);
  });

  it("marks outdated by content hash for data packs, by version for base", () => {
    const record = { version: "abc123", bytes: 1, downloadedAt: "" };
    assert.equal(
      isPackOutdated(record, { manifestVersion: "1.2.3", packHash: "def456" }),
      true,
    );
    assert.equal(
      isPackOutdated(record, { manifestVersion: "1.2.3", packHash: "abc123" }),
      false,
    );
    assert.equal(
      isPackOutdated(undefined, { manifestVersion: "1.2.3", packHash: "abc123" }),
      false,
    );
    assert.equal(
      isPackOutdated(
        { version: "1.2.2", bytes: 1, downloadedAt: "" },
        { manifestVersion: "1.2.3" },
      ),
      true,
    );
    assert.equal(
      isPackOutdated(
        { version: "1.2.3", bytes: 1, downloadedAt: "" },
        { manifestVersion: "1.2.3" },
      ),
      false,
    );
  });

  it("hashes content deterministically", () => {
    const a = new TextEncoder().encode('{"1":["a"]}');
    const b = new TextEncoder().encode('{"1":["b"]}');
    assert.equal(fnv1aHash(a), fnv1aHash(new TextEncoder().encode('{"1":["a"]}')));
    assert.notEqual(fnv1aHash(a), fnv1aHash(b));
    assert.equal(hashJson({ "1": ["a"] }), fnv1aHash(a));
  });

  it("availability unions standalone packs with the base bundle", () => {
    const state: OfflinePacksState = {
      packs: {
        base: {
          version: "1.2.1",
          bytes: 10,
          downloadedAt: "",
          textId: "msi",
          translationKey: "indonesian_affairs",
        },
        [translationPackId("english_saheeh")]: {
          version: "1.2.1",
          bytes: 10,
          downloadedAt: "",
        },
      },
    };
    assert.deepEqual([...getAvailableTextIds(state)].sort(), ["msi"]);
    assert.deepEqual(
      [...getAvailableTranslationKeys(state)].sort(),
      ["english_saheeh", "indonesian_affairs"],
    );
  });

  it("builds endpoint urls and base page list without per-surah/juz shells", () => {
    assert.equal(offlineTextUrl("indopak"), "/api/offline/text/indopak");
    assert.equal(
      offlineTranslationUrl("english_saheeh"),
      "/api/offline/translation/english_saheeh",
    );
    // Surat/juz tidak diunduh sebagai shell dokumen per rute: shell netral
    // /offline dipakai saat offline, lalu PwaLocalShell merender dari JSON.
    assert.ok(BASE_PAGE_URLS.includes("/"));
    assert.ok(BASE_PAGE_URLS.includes("/offline"));
    assert.ok(!BASE_PAGE_URLS.includes("/quran-apps/1"));
    assert.ok(!BASE_PAGE_URLS.includes("/quran-apps/juz/1"));
    assert.ok(!BASE_PAGE_URLS.includes("/quran-apps/114"));
    assert.ok(!BASE_PAGE_URLS.includes("/quran-apps/juz/30"));
  });

  it("detects active offline pairs from standalone or base-bundled packs", () => {
    const state: OfflinePacksState = {
      packs: {
        base: {
          version: "1.2.5",
          bytes: 10,
          downloadedAt: "",
          textId: "msi",
          translationKey: "indonesian_affairs",
        },
        [textPackId("uthmani")]: {
          version: "hash",
          bytes: 10,
          downloadedAt: "",
        },
      },
    };
    assert.equal(hasActiveOfflinePair(state, "msi", "indonesian_affairs"), true);
    assert.equal(hasActiveOfflinePair(state, "uthmani", "indonesian_affairs"), true);
    assert.equal(hasActiveOfflinePair(state, "msi", "english_saheeh"), false);
    assert.equal(hasActiveOfflinePair(state, "indopak", "indonesian_affairs"), false);
  });

  it("detects app updates and outdated installed packs from manifest", () => {
    const manifest = {
      version: "1.2.6",
      packs: [
        { id: "base", kind: "base" as const, bytes: null },
        {
          id: "translation:english_saheeh",
          kind: "translation" as const,
          translationKey: "english_saheeh",
          bytes: 10,
          hash: "newhash",
        },
      ],
    };
    const state: OfflinePacksState = {
      packs: {
        base: { version: "1.2.5", bytes: 10, downloadedAt: "" },
        "translation:english_saheeh": {
          version: "newhash",
          bytes: 10,
          downloadedAt: "",
        },
      },
    };
    assert.equal(isAppUpdateAvailable(manifest), true);
    assert.equal(isAppUpdateAvailable({ ...manifest, version: "1.2.5" }), false);
    assert.equal(isAppUpdateAvailable(null), false);
    assert.deepEqual(getOutdatedPackIds(manifest, state), ["base"]);
    assert.equal(hasOutdatedOfflinePacks(manifest, state), true);
    // Tanpa paket terpasang tidak ada yang usang.
    assert.deepEqual(getOutdatedPackIds(manifest, { packs: {} }), []);
  });

  it("extracts asset urls from html and css", () => {
    const html =
      '<script src="/_next/static/chunks/main.js"></script>' +
      '<link href="/_next/static/css/app.css" rel="stylesheet">' +
      '<img src="/img/quran-logo.svg">' +
      '<a href="https://example.com/x">luar</a>';
    assert.deepEqual(extractAssetUrls(html).sort(), [
      "/_next/static/chunks/main.js",
      "/_next/static/css/app.css",
      "/img/quran-logo.svg",
    ]);
    // Font hanya muncul di payload flight HTML (bukan href).
    const flightHtml =
      'self.__next_f.push([1,"\\u002f_next/static/media/Hafs_20-s.p.abc.woff2\\u002f"])';
    // Bentuk nyata di HTML: path muncul sebagai string biasa/ter-escape.
    const flightReal =
      '"src":"/_next/static/media/Hafs_20-s.p.abc.woff2\\""';
    assert.ok(
      extractAssetUrls(flightHtml + flightReal).includes(
        "/_next/static/media/Hafs_20-s.p.abc.woff2",
      ),
    );
    const css =
      '@font-face{src:url(/_next/static/media/Hafs_20.woff2) format("woff2")}' +
      '.a{background:url("/_next/static/media/x.png?v=1")}';
    assert.deepEqual(extractCssAssetUrls(css).sort(), [
      "/_next/static/media/Hafs_20.woff2",
      "/_next/static/media/x.png?v=1",
    ]);
  });

  it("formats bytes compactly", () => {
    assert.equal(formatBytes(512, "en"), "512 B");
    assert.match(formatBytes(2048, "en"), /KB$/);
    assert.match(formatBytes(1.5 * 1024 * 1024, "en"), /MB$/);
  });
});
