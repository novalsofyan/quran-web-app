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
  LOCALES,
  type Locale,
  type UIStrings,
} from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/client";
import {
  TRANSLATION_COOKIE,
  type TranslationOption,
} from "@/lib/quran/translation";
import { LOCALE_COOKIE } from "@/lib/i18n/dictionaries";
import TranslationPicker from "@/components/quran/translation-picker";

const MIN_FONT_SCALE = 0.75;
const MAX_FONT_SCALE = 1.75;

function getFontScaleSnapshot(): number {
  return readSettings().fontScale ?? 1;
}

function getAyatFontScaleSnapshot(): number {
  return readSettings().ayatFontScale ?? 1;
}

/** Steper ukuran font: dipakai terpisah untuk teks website & teks ayat. */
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
    <>
      <p className="text-xs font-semibold tracking-wide text-neutral-500 uppercase dark:text-neutral-400">
        {label}
      </p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onDelta(-0.125)}
          disabled={scale <= MIN_FONT_SCALE}
          aria-label={label}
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
          aria-label={label}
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
    </>
  );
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

/** Event instalasi aplikasi dari browser (belum ada di lib DOM standar). */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface SettingsFabProps {
  translations: TranslationOption[];
  /** Kunci terjemahan aktif dari cookie, dibaca server (SSR). */
  initialTranslationKey: string;
  /** Bahasa antarmuka aktif dari cookie, dibaca server (SSR). */
  initialLocale: Locale;
}

/**
 * Tombol gear mengambang (kanan bawah) yang membuka popup pengaturan berisi
 * bahasa aplikasi, ukuran font, dan bahasa terjemahan. Semua pengaturan
 * tersimpan lokal (localStorage) dan dicerminkan ke cookie untuk SSR.
 */
export default function SettingsFab({
  translations,
  initialTranslationKey,
  initialLocale,
}: SettingsFabProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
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
    setIsOpen(false);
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

  // Label mengikuti locale lokal (beralih instan), nilai server (prop)
  // dipakai sebagai patokan awal sebelum hidrasi.
  const storedLocale = useLocale();
  const locale = isOpen ? storedLocale : initialLocale;
  const strings = dictionaries[locale];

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

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const ubahSkala = (
    current: number,
    delta: number,
    tulis: (next: number) => void,
  ) => {
    const next =
      Math.round(
        Math.min(
          MAX_FONT_SCALE,
          Math.max(MIN_FONT_SCALE, current + delta),
        ) * 1000,
      ) / 1000;
    tulis(next);
  };

  const ubahFontScale = (delta: number) =>
    ubahSkala(fontScale, delta, (next) => writeSettings({ fontScale: next }));

  const ubahAyatFontScale = (delta: number) =>
    ubahSkala(ayatFontScale, delta, (next) =>
      writeSettings({ ayatFontScale: next }),
    );

  const gantiBahasa = (code: Locale) => {
    const defaultTranslation = DEFAULT_TRANSLATION_BY_LOCALE[code];
    tulisCookie(LOCALE_COOKIE, code);
    tulisCookie(TRANSLATION_COOKIE, defaultTranslation);
    writeSettings({ locale: code, translationKey: defaultTranslation });
    router.refresh();
  };

  return (
    <>
      {/* Panel selalu ter-render (SSR), visibilitas diatur lewat class. */}
      <div
        id="pengaturan"
        role="dialog"
        aria-label={strings.settingsTitle}
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`fixed right-4 bottom-24 z-50 max-h-[calc(100dvh-8rem)] w-[min(21rem,calc(100vw-2rem))] overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl ring-1 ring-green-900/10 transition-all duration-300 dark:bg-neutral-900 dark:text-neutral-100 ${
          isOpen
            ? "visible translate-y-0 opacity-100"
            : "pointer-events-none invisible translate-y-2 opacity-0"
        }`}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-green-950 dark:text-white">
            {strings.settingsTitle}
          </h2>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label={strings.settingsTitle}
            className="flex h-8 w-8 items-center justify-center rounded-full transition-all duration-300 hover:rotate-90 hover:bg-green-50 dark:hover:bg-neutral-800"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-4 w-4" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <section aria-label={strings.siteLanguage} className="mt-5">
          <p className="text-sm font-semibold text-green-950 dark:text-white">
            {strings.siteLanguage}
          </p>
          <div
            role="radiogroup"
            aria-label={strings.siteLanguage}
            className="mt-2 flex flex-wrap gap-2"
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
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none active:scale-[0.97] ${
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

        <hr className="my-5 border-green-900/10 dark:border-white/10" />

        <section aria-label={strings.fontSize}>
          <p className="text-sm font-semibold text-green-950 dark:text-white">
            {strings.fontSize}
          </p>

          <div className="mt-4">
            <FontScaleControl
              label={strings.uiFontSizeLabel}
              scale={fontScale}
              strings={strings}
              onDelta={ubahFontScale}
              onReset={() => writeSettings({ fontScale: 1 })}
            />
          </div>

          <div className="mt-5">
            <FontScaleControl
              label={strings.ayatFontSizeLabel}
              scale={ayatFontScale}
              strings={strings}
              onDelta={ubahAyatFontScale}
              onReset={() => writeSettings({ ayatFontScale: 1 })}
            />
          </div>
        </section>

        <hr className="my-5 border-green-900/10 dark:border-white/10" />

        <TranslationPicker
          translations={translations}
          initialKey={activeTranslation}
          locale={locale}
          heading={strings.translationLanguage}
          onSelect={() => setIsOpen(false)}
        />

        {installPrompt && (
          <>
            <hr className="my-5 border-green-900/10 dark:border-white/10" />
            <button
              type="button"
              onClick={handleInstall}
              className="btn-primary w-full"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <path d="m7 10 5 5 5-5" />
                <path d="M12 15V3" />
              </svg>
              {strings.installApp}
            </button>
          </>
        )}

        <p className="mt-5 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
          {strings.settingsSavedNote}
        </p>
      </div>

      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls="pengaturan"
        aria-label={strings.settingsTitle}
        className={`fixed right-5 bottom-5 z-50 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg transition-all duration-300 hover:scale-105 hover:rotate-45 hover:bg-green-800 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 active:scale-95 ${
          isOpen ? "rotate-45 bg-green-950" : "bg-green-700"
        }`}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
          <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      </button>
    </>
  );
}
