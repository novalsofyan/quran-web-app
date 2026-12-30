import { Suspense } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { getTranslations } from "@/lib/quran/api";
import { TRANSLATION_COOKIE } from "@/lib/quran/translation";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/server";
import SettingsPanel from "@/components/settings/settings-panel";

export async function generateMetadata(): Promise<Metadata> {
  return { title: dictionaries[(await getLocale())].settingsPageTitle };
}

async function SettingsContent() {
  // Urutan sekuensial disengaja: baca cookie request dulu, baru cache API
  // (pelajaran dari Cache Components di OpenNext/Cloudflare).
  const locale = await getLocale();
  const cookieStore = await cookies();
  const translations = await getTranslations();
  const strings = dictionaries[locale];
  const initialTranslationKey = cookieStore.get(TRANSLATION_COOKIE)?.value ?? "";

  return (
    <main className="mx-auto w-full max-w-3xl grow px-4 pt-10 pb-16 sm:px-6">
      <header className="animate-fade-up max-w-2xl">
        <p className="text-xs font-semibold tracking-widest text-green-700 uppercase dark:text-green-400">
          {strings.settingsEyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-green-950 sm:text-4xl dark:text-white">
          {strings.settingsPageTitle}
        </h1>
      </header>

      <div className="mt-8">
        <SettingsPanel
          translations={translations}
          initialTranslationKey={initialTranslationKey}
        />
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <main
          className="mx-auto w-full max-w-3xl grow px-4 pt-10 pb-16 sm:px-6"
          aria-busy="true"
        >
          <div className="h-9 w-48 animate-pulse rounded-full bg-green-200 dark:bg-neutral-800" />
          <div className="mt-8 h-40 animate-pulse rounded-3xl bg-green-200 dark:bg-neutral-800" />
          <div className="mt-5 h-40 animate-pulse rounded-3xl bg-green-200 dark:bg-neutral-800" />
          <span className="sr-only">Loading…</span>
        </main>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}
