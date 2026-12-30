"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  readSettings,
  subscribeSettings,
  writeSettings,
} from "@/lib/settings";
import {
  DEFAULT_TRANSLATION_BY_LOCALE,
  dictionaries,
  LOCALE_COOKIE,
  LOCALES,
  type Locale,
  type UIStrings,
} from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/client";
import {
  TRANSLATION_COOKIE,
  type TranslationOption,
} from "@/lib/quran/translation";
import {
  parseQuranTextId,
  QURAN_TEXT_COOKIE,
  QURAN_TEXT_IDS,
  type QuranTextId,
} from "@/lib/quran/text-choice";
import {
  TAJWID_COOKIE,
  TAJWID_COOKIE_ON,
  TAJWID_FEATURE_ENABLED,
} from "@/lib/quran/tajwid-feature";
import TranslationPicker from "@/components/quran/translation-picker";
import DataBackup from "@/components/settings/data-backup";
import OfflinePacks from "@/components/settings/offline-packs";
import {
  getAvailableTextIds,
  getAvailableTranslationKeys,
} from "@/lib/offline/packs";
import { useOfflinePacksState, useOnline } from "@/lib/offline/client";
import { usePwaLocalMode } from "@/components/pwa/pwa-local-context";

const MIN_FONT_SCALE = 0.75;
const MAX_FONT_SCALE = 1.75;

function getFontScaleSnapshot(): number {
  return readSettings().fontScale ?? 1;
}

function getAyatFontScaleSnapshot(): number {
  return readSettings().ayatFontScale ?? 1;
}

function getQuranTextSnapshot(): QuranTextId {
  return parseQuranTextId(readSettings().quranTextId);
}

function getTajwidOnSnapshot(): boolean {
  return readSettings().tajwidColors ?? false;
}

function getTajwidAcceptedSnapshot(): boolean {
  return readSettings().tajwidWarningAccepted ?? false;
}

function fontScaleLabel(scale: number, strings: UIStrings): string {
  if (scale <= 0.875) return strings.fontSmall;
  if (scale <= 1) return strings.fontNormal;
  if (scale <= 1.25) return strings.fontLarge;
  return strings.fontXLarge;
}

/** Tulis cookie (dipisah dari komponen agar mutasi DOM jelas). */
function tulisCookie(nama: string, nilai: string): void {
  document.cookie = `${nama}=${encodeURIComponent(nilai)}; path=/; max-age=31536000; samesite=lax`;
}

/** Cookie tajwid hanya bernilai 1 bila toggle menyala DAN peringatan disetujui. */
function sinkronCookieTajwid(on: boolean, accepted: boolean): void {
  if (on && accepted) {
    tulisCookie(TAJWID_COOKIE, TAJWID_COOKIE_ON);
  } else {
    document.cookie = `${TAJWID_COOKIE}=; path=/; max-age=0; samesite=lax`;
  }
}

/** Event instalasi aplikasi dari browser (belum ada di lib DOM standar). */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/** Stepper ukuran font: dipakai terpisah untuk teks website & teks ayat. */
function FontScaleControl({
  label,
  scale,
  strings,
  onDelta,
  onReset,
}: {
  label: string;
  scale: number;
  strings: UIStrings;
  onDelta: (delta: number) => void;
  onReset: () => void;
}) {
  const stepperButtonClassName =
    "flex h-11 w-11 items-center justify-center rounded-full bg-green-50 text-lg font-bold text-green-800 transition-all duration-300 hover:bg-green-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-green-950 dark:text-green-300 dark:hover:bg-green-900";
  return (
    <div>
      <p className="text-xs font-semibold tracking-wide text-neutral-500 uppercase dark:text-neutral-400">
        {label}
      </p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onDelta(-0.125)}
          disabled={scale <= MIN_FONT_SCALE}
          aria-label={`${label} -`}
          className={stepperButtonClassName}
        >
          A-
        </button>
        <div className="text-center">
          <p className="text-lg leading-none font-bold text-green-950 dark:text-white">
            {Math.round(scale * 100)}%
          </p>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            {fontScaleLabel(scale, strings)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onDelta(0.125)}
          disabled={scale >= MAX_FONT_SCALE}
          aria-label={`${label} +`}
          className={stepperButtonClassName}
        >
          A+
        </button>
      </div>
      {scale !== 1 && (
        <button
          type="button"
          onClick={onReset}
          className="mt-2 w-full text-center text-xs font-medium text-green-700 underline-offset-4 transition-colors duration-300 hover:text-green-900 hover:underline dark:text-green-300"
        >
          {strings.fontReset}
        </button>
      )}
    </div>
  );
}

interface SettingsPanelProps {
  translations: TranslationOption[];
  /** Kunci terjemahan aktif dari cookie, dibaca server (SSR). */
  initialTranslationKey: string;
}

/**
 * Isi halaman /settings (bukan popup): bahasa aplikasi, ukuran font teks
 * website, ukuran font ayat Qur'an, bahasa terjemahan, dan tombol instal
 * aplikasi. Pengaturan tersimpan lokal (localStorage) dan dicerminkan ke
 * cookie untuk SSR.
 */
export default function SettingsPanel({
  translations,
  initialTranslationKey,
}: SettingsPanelProps) {
  const router = useRouter();
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  // Tangkap event instalasi aplikasi dari browser bila tersedia.
  useEffect(() => {
    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => setInstallPrompt(null);
    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setInstallPrompt(null);
    }
  };

  const fontScale = useSyncExternalStore(
    subscribeSettings,
    getFontScaleSnapshot,
    () => 1,
  );
  const ayatFontScale = useSyncExternalStore(
    subscribeSettings,
    getAyatFontScaleSnapshot,
    () => 1,
  );
  const quranTextId = useSyncExternalStore(
    subscribeSettings,
    getQuranTextSnapshot,
    () => parseQuranTextId(undefined),
  );
  const tajwidOnSetting = useSyncExternalStore(
    subscribeSettings,
    getTajwidOnSnapshot,
    () => false,
  );
  const tajwidAccepted = useSyncExternalStore(
    subscribeSettings,
    getTajwidAcceptedSnapshot,
    () => false,
  );
  const locale = useLocale();
  const strings = dictionaries[locale];
  const online = useOnline();
  const localMode = usePwaLocalMode();
  const offlinePacksState = useOfflinePacksState();
  const availableTextIds = getAvailableTextIds(offlinePacksState);
  const availableTranslationKeys =
    getAvailableTranslationKeys(offlinePacksState);

  const activeTranslation =
    translations.find(
      (translation) => translation.key === initialTranslationKey,
    )?.languageIsoCode === locale
      ? initialTranslationKey
      : DEFAULT_TRANSLATION_BY_LOCALE[locale];

  // Skala font website diterapkan ke root (rem) sehingga seluruh teks
  // aplikasi ikut membesar/mengecil. Nilai awal dipasang script
  // beforeInteractive di layout agar tidak ada kedipan ukuran.
  useEffect(() => {
    document.documentElement.style.fontSize = `${fontScale * 16}px`;
  }, [fontScale]);

  // Skala font ayat terpisah: hanya variabel CSS --ayat-font-scale yang
  // dipakai kelas .ayat-text/.ayat-text-sm, tidak menyentuh root.
  useEffect(() => {
    if (ayatFontScale === 1) {
      document.documentElement.style.removeProperty("--ayat-font-scale");
    } else {
      document.documentElement.style.setProperty(
        "--ayat-font-scale",
        String(ayatFontScale),
      );
    }
  }, [ayatFontScale]);

  const ubahSkala = (
    current: number,
    delta: number,
    tulis: (next: number) => void,
  ) => {
    const next =
      Math.round(
        Math.min(MAX_FONT_SCALE, Math.max(MIN_FONT_SCALE, current + delta)) *
          1000,
      ) / 1000;
    tulis(next);
  };

  const ubahFontScale = (delta: number) =>
    ubahSkala(fontScale, delta, (next) => writeSettings({ fontScale: next }));

  const ubahAyatFontScale = (delta: number) =>
    ubahSkala(ayatFontScale, delta, (next) =>
      writeSettings({ ayatFontScale: next }),
    );

  const gantiTeks = (textId: QuranTextId) => {
    tulisCookie(QURAN_TEXT_COOKIE, textId);
    writeSettings({ quranTextId: textId });
    // Mode lokal PWA (online maupun offline) tidak perlu refresh server:
    // Reader langsung mengikuti pengaturan lokal.
    if (online && !localMode) router.refresh();
  };

  const setujuiTajwid = () => {
    writeSettings({ tajwidWarningAccepted: true });
  };

  const gantiTajwid = (on: boolean) => {
    sinkronCookieTajwid(on, tajwidAccepted);
    writeSettings({ tajwidColors: on });
    if (online && !localMode) router.refresh();
  };

  const gantiBahasa = (code: Locale) => {
    const defaultTranslation = DEFAULT_TRANSLATION_BY_LOCALE[code];
    tulisCookie(LOCALE_COOKIE, code);
    tulisCookie(TRANSLATION_COOKIE, defaultTranslation);
    writeSettings({ locale: code, translationKey: defaultTranslation });
    if (online && !localMode) router.refresh();
  };

  const cardClassName =
    "rounded-3xl border border-green-900/10 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-neutral-900";
  const headingClassName =
    "text-lg font-bold tracking-tight text-green-950 dark:text-white";

  return (
    <div className="space-y-5">
      <section
        aria-label={strings.siteLanguage}
        className={`animate-fade-up ${cardClassName}`}
      >
        <h2 className={headingClassName}>{strings.siteLanguage}</h2>
        <div
          role="radiogroup"
          aria-label={strings.siteLanguage}
          className="mt-4 flex flex-wrap gap-2"
        >
          {LOCALES.map((item) => {
            const active = item.code === locale;
            return (
              <button
                key={item.code}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => gantiBahasa(item.code)}
                className={`rounded-full px-5 py-2.5 text-sm font-medium transition-all duration-300 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none active:scale-[0.97] ${
                  active
                    ? "bg-green-700 text-white shadow-md hover:bg-green-800"
                    : "bg-white text-neutral-700 ring-1 ring-green-900/15 hover:-translate-y-0.5 hover:border-green-600/50 hover:bg-green-50 hover:text-green-800 hover:shadow-sm dark:bg-neutral-800 dark:text-neutral-200 dark:ring-white/15 dark:hover:bg-neutral-700"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      <section
        aria-label={strings.fontSize}
        className={`animate-fade-up ${cardClassName}`}
        style={{ animationDelay: "70ms" }}
      >
        <h2 className={headingClassName}>{strings.fontSize}</h2>
        <div className="mt-4 grid gap-6 sm:grid-cols-2">
          <FontScaleControl
            label={strings.uiFontSizeLabel}
            scale={fontScale}
            strings={strings}
            onDelta={ubahFontScale}
            onReset={() => writeSettings({ fontScale: 1 })}
          />
          <FontScaleControl
            label={strings.ayatFontSizeLabel}
            scale={ayatFontScale}
            strings={strings}
            onDelta={ubahAyatFontScale}
            onReset={() => writeSettings({ ayatFontScale: 1 })}
          />
        </div>
      </section>

      <section
        aria-label={strings.quranTextLabel}
        className={`animate-fade-up ${cardClassName}`}
        style={{ animationDelay: "110ms" }}
      >
        <h2 className={headingClassName}>{strings.quranTextLabel}</h2>
        <div
          role="radiogroup"
          aria-label={strings.quranTextLabel}
          className="mt-4 flex flex-wrap gap-2"
        >
          {QURAN_TEXT_IDS.map((textId) => {
            const active = textId === quranTextId;
            const label =
              textId === "uthmani"
                ? strings.quranTextUthmani
                : textId === "msi"
                  ? strings.quranTextMsi
                  : strings.quranTextIndopak;
            const unavailableOffline =
              !online && !availableTextIds.has(textId) && !active;
            return (
              <button
                key={textId}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={unavailableOffline}
                title={unavailableOffline ? strings.offlineDataMissing : undefined}
                onClick={() => gantiTeks(textId)}
                className={`rounded-full px-5 py-2.5 text-sm font-medium transition-all duration-300 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none active:scale-[0.97] ${
                  active
                    ? "bg-green-700 text-white shadow-md hover:bg-green-800"
                    : "bg-white text-neutral-700 ring-1 ring-green-900/15 hover:-translate-y-0.5 hover:border-green-600/50 hover:bg-green-50 hover:text-green-800 hover:shadow-sm dark:bg-neutral-800 dark:text-neutral-200 dark:ring-white/15 dark:hover:bg-neutral-700"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
          {strings.quranTextHint}
        </p>
        {!online &&
          QURAN_TEXT_IDS.some(
            (id) => id !== quranTextId && !availableTextIds.has(id),
          ) && (
            <p className="mt-2 text-sm leading-relaxed text-amber-800 dark:text-amber-200">
              {strings.offlineDataMissing}
            </p>
          )}
      </section>

      {TAJWID_FEATURE_ENABLED && (
        <section
          aria-label={strings.tajwidLabel}
          className={`animate-fade-up ${cardClassName}`}
          style={{ animationDelay: "125ms" }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <h2 className={headingClassName}>{strings.tajwidLabel}</h2>
            <span className="rounded-full bg-amber-600 px-2.5 py-0.5 text-xs font-bold tracking-wider text-white">
              {strings.tajwidAlphaBadge}
            </span>
          </div>
          <p
            role="note"
            className="mt-4 rounded-2xl border border-amber-700/30 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950 dark:border-amber-400/30 dark:bg-amber-950/30 dark:text-amber-100"
          >
            {strings.tajwidWarning}
          </p>
          {!tajwidAccepted ? (
            <button
              type="button"
              onClick={setujuiTajwid}
              className="btn-secondary mt-4"
            >
              {strings.tajwidAcceptWarning}
            </button>
          ) : (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                role="switch"
                aria-checked={tajwidOnSetting}
                onClick={() => gantiTajwid(!tajwidOnSetting)}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-all duration-300 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none active:scale-[0.97] ${
                  tajwidOnSetting
                    ? "bg-green-700 text-white shadow-md hover:bg-green-800"
                    : "bg-white text-neutral-700 ring-1 ring-green-900/15 hover:-translate-y-0.5 hover:bg-green-50 dark:bg-neutral-800 dark:text-neutral-200 dark:ring-white/15 dark:hover:bg-neutral-700"
                }`}
              >
                {tajwidOnSetting ? strings.tajwidToggleOn : strings.tajwidToggleOff}
              </button>
              <span className="text-xs font-semibold text-amber-800 dark:text-amber-200">
                {strings.tajwidNotTeacherChecked}
              </span>
            </div>
          )}
          {tajwidAccepted && quranTextId !== "uthmani" && (
            <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-300">
              {strings.tajwidUnavailable}
            </p>
          )}
        </section>
      )}

      <section
        aria-label={strings.translationLanguage}
        className={`animate-fade-up ${cardClassName}`}
        style={{ animationDelay: "140ms" }}
      >
        <TranslationPicker
          translations={translations}
          initialKey={activeTranslation}
          locale={locale}
          heading={strings.translationLanguage}
          unavailableKeys={
            online
              ? undefined
              : new Set(
                  translations
                    .filter(
                      (translation) =>
                        translation.key !== activeTranslation &&
                        !availableTranslationKeys.has(translation.key),
                    )
                    .map((translation) => translation.key),
                )
          }
          unavailableNote={online ? undefined : strings.offlineDataMissing}
        />
      </section>

      <OfflinePacks
        translations={translations}
        initialTranslationKey={activeTranslation}
      />

      <section
        id="backup"
        aria-label={strings.backupTitle}
        className={`animate-fade-up ${cardClassName} scroll-mt-28`}
        style={{ animationDelay: "210ms" }}
      >
        <h2 className={headingClassName}>{strings.backupTitle}</h2>
        <div className="mt-4">
          <DataBackup />
        </div>
      </section>

      {installPrompt && (
        <section
          className={`animate-fade-up ${cardClassName}`}
          style={{ animationDelay: "280ms" }}
        >
          <button
            type="button"
            onClick={handleInstall}
            className="btn-primary w-full"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <path d="m7 10 5 5 5-5" />
              <path d="M12 15V3" />
            </svg>
            {strings.installApp}
          </button>
        </section>
      )}

      <p className="animate-fade-up text-center text-xs leading-relaxed text-neutral-500 dark:text-neutral-400" style={{ animationDelay: "280ms" }}>
        {strings.settingsSavedNote}
      </p>
    </div>
  );
}
