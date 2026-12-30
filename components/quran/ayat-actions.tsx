"use client";

import { useActionState, useEffect, useState } from "react";
import {
  BOOKMARKS_EVENT,
  isBookmarked,
  toggleBookmark,
} from "@/lib/quran/bookmarks";
import { submitAyaNote, type NoteActionState } from "@/lib/quran/note-action";
import { buildTajwidReportMailto } from "@/lib/quran/tajwid-report";
import {
  LAST_READ_EVENT,
  readLastRead,
  saveLastRead,
} from "@/lib/quran/last-read";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/client";
import { useOnline } from "@/lib/offline/client";

interface AyatActionsProps {
  nomorSurat: number;
  namaLatin: string;
  nomorAyat: number;
  teksArab: string;
  teksIndonesia: string;
  translationKey: string;
  /** Nama hukum tajwid ALPHA pada ayat ini (lokalisasi server); kosong = tanpa tombol lapor. */
  tajwidLawNames?: string[];
}

const buttonClassName =
  "inline-flex items-center gap-1.5 rounded-full border border-green-900/15 px-3 py-1.5 text-xs font-medium text-green-800 transition-all duration-300 hover:-translate-y-0.5 hover:border-green-600/40 hover:bg-green-50 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none dark:border-white/15 dark:text-green-200 dark:hover:border-green-500/50 dark:hover:bg-neutral-800";

const inputClassName =
  "mt-1 w-full rounded-xl border border-green-900/15 bg-white px-3 py-2 text-sm text-neutral-800 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none dark:border-white/15 dark:bg-neutral-800 dark:text-neutral-100";

const labelClassName =
  "mt-3 block text-xs font-semibold tracking-wide text-green-900 uppercase dark:text-green-300";

/**
 * Aksi per ayat: salin, bagikan (tautan #ayat-N), bookmark (localStorage),
 * dan form koreksi yang dikirim langsung ke QuranEnc (Server Action).
 */
export default function AyatActions({
  nomorSurat,
  namaLatin,
  nomorAyat,
  teksArab,
  teksIndonesia,
  translationKey,
  tajwidLawNames = [],
}: AyatActionsProps) {
  const locale = useLocale();
  const strings = dictionaries[locale];
  const online = useOnline();
  const [bookmarked, setBookmarked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isLastRead, setIsLastRead] = useState(false);
  const [showCorrection, setShowCorrection] = useState(false);
  const [noteState, noteAction, notePending] = useActionState<
    NoteActionState,
    FormData
  >(submitAyaNote, { status: "idle" });

  useEffect(() => {
    const sync = () => setBookmarked(isBookmarked(nomorSurat, nomorAyat));
    sync();
    window.addEventListener(BOOKMARKS_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(BOOKMARKS_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [nomorSurat, nomorAyat]);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    const sync = () => {
      const lastRead = readLastRead();
      setIsLastRead(
        lastRead?.nomorSurat === nomorSurat &&
          lastRead?.nomorAyat === nomorAyat,
      );
    };
    sync();
    window.addEventListener(LAST_READ_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(LAST_READ_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [nomorSurat, nomorAyat]);

  const ayatUrl = () =>
    `${window.location.origin}/quran-apps/${nomorSurat}#ayat-${nomorAyat}`;

  // Laporan warna tajwid ALPHA ke email pengembang (bukan QuranEnc),
  // pola mailto seperti form saran di halaman About.
  const tajwidReportUrl = () =>
    buildTajwidReportMailto({
      nomorSurat,
      namaLatin,
      nomorAyat,
      lawNames: tajwidLawNames,
    });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `${teksArab}\n\n${teksIndonesia}\n\n— QS. ${namaLatin} (${nomorSurat}): ${nomorAyat}`,
      );
      setCopied(true);
    } catch {
      // Clipboard tidak tersedia (mis. konteks non-HTTPS): abaikan diam-diam.
    }
  };

  const handleShare = async () => {
    const url = ayatUrl();
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `${namaLatin} (${nomorSurat}): ${nomorAyat}`,
          text: teksIndonesia,
          url,
        });
        return;
      } catch {
        return; // pengguna membatalkan dialog bagikan
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      // abaikan
    }
  };

  const handleSaveLastRead = () => {
    saveLastRead({ nomorSurat, namaLatin, nomorAyat });
    setIsLastRead(true);
  };

  const handleBookmark = () => {
    setBookmarked(
      toggleBookmark({
        nomorSurat,
        namaLatin,
        nomorAyat,
        teksIndonesia: teksIndonesia.slice(0, 180),
      }),
    );
  };

  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleSaveLastRead}
          aria-pressed={isLastRead}
          className={
            isLastRead
              ? "inline-flex items-center gap-1.5 rounded-full bg-green-700 px-3 py-1.5 text-xs font-medium text-white transition-all duration-300 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none"
              : buttonClassName
          }
        >
          {isLastRead && (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5"
              aria-hidden="true"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          )}
          {isLastRead ? strings.savedLastRead : strings.saveLastRead}
        </button>
        <button type="button" onClick={handleCopy} className={buttonClassName}>
          {copied ? strings.copiedVerse : strings.copyVerse}
        </button>
        <button type="button" onClick={handleShare} className={buttonClassName}>
          {strings.shareVerse}
        </button>
        <button
          type="button"
          onClick={handleBookmark}
          aria-pressed={bookmarked}
          className={
            bookmarked
              ? "inline-flex items-center gap-1.5 rounded-full bg-green-700 px-3 py-1.5 text-xs font-medium text-white transition-all duration-300 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none"
              : buttonClassName
          }
        >
          {bookmarked ? strings.unbookmarkVerse : strings.bookmarkVerse}
        </button>
        <button
          type="button"
          onClick={() => setShowCorrection((v) => !v)}
          aria-expanded={showCorrection}
          className={buttonClassName}
        >
          {strings.correctionToggle}
        </button>
        {tajwidLawNames.length > 0 && (
          <a
            href={tajwidReportUrl()}
            title={strings.tajwidReportNote}
            className={buttonClassName}
          >
            {strings.tajwidReportWrong} ({strings.tajwidAlphaBadge})
          </a>
        )}
      </div>

      {showCorrection && !online && (
        <p
          role="alert"
          className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm leading-relaxed text-amber-900 dark:bg-amber-950/40 dark:text-amber-100"
        >
          {strings.needsInternet}
        </p>
      )}

      {showCorrection && online && (
        <form action={noteAction} className="mt-4 rounded-2xl bg-green-50 p-4 dark:bg-neutral-800">
          <input type="hidden" name="translation_key" value={translationKey} />
          <input type="hidden" name="sura" value={nomorSurat} />
          <input type="hidden" name="aya" value={nomorAyat} />

          <p
            id={`correction-intro-${nomorSurat}-${nomorAyat}`}
            className="mb-3 rounded-xl bg-white px-3 py-2 text-xs leading-relaxed font-medium text-green-900 ring-1 ring-green-700/15 dark:bg-neutral-900 dark:text-green-200 dark:ring-white/10"
          >
            {strings.correctionIntro}
          </p>

          <label htmlFor={`note-${nomorSurat}-${nomorAyat}`} className={`${labelClassName} mt-0`}>
            {strings.correctionNoteLabel}
          </label>
          <textarea
            id={`note-${nomorSurat}-${nomorAyat}`}
            name="note"
            required
            rows={3}
            maxLength={2000}
            placeholder={strings.correctionNotePlaceholder}
            aria-describedby={`correction-intro-${nomorSurat}-${nomorAyat}`}
            className={inputClassName}
          />

          <label htmlFor={`suggested-${nomorSurat}-${nomorAyat}`} className={labelClassName}>
            {strings.correctionSuggestionLabel}
          </label>
          <input
            id={`suggested-${nomorSurat}-${nomorAyat}`}
            name="suggested_translation"
            type="text"
            maxLength={2000}
            className={inputClassName}
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor={`name-${nomorSurat}-${nomorAyat}`} className={labelClassName}>
                {strings.correctionNameLabel}
              </label>
              <input
                id={`name-${nomorSurat}-${nomorAyat}`}
                name="name"
                type="text"
                maxLength={100}
                className={inputClassName}
              />
            </div>
            <div>
              <label htmlFor={`email-${nomorSurat}-${nomorAyat}`} className={labelClassName}>
                {strings.correctionEmailLabel}
              </label>
              <input
                id={`email-${nomorSurat}-${nomorAyat}`}
                name="email"
                type="email"
                maxLength={200}
                className={inputClassName}
              />
            </div>
          </div>

          {noteState.status === "success" && (
            <p role="status" className="mt-3 text-sm font-medium text-green-800 dark:text-green-300">
              {strings.correctionSuccess}
            </p>
          )}
          {noteState.status === "error" && (
            <p role="alert" className="mt-3 text-sm font-medium text-red-700 dark:text-red-300">
              {noteState.code === "missing"
                ? strings.correctionErrorMissing
                : noteState.code === "invalid"
                  ? strings.correctionErrorInvalid
                  : strings.correctionErrorFailed}
            </p>
          )}

          <button
            type="submit"
            disabled={notePending}
            className="btn-primary mt-4 disabled:opacity-60"
          >
            {notePending ? strings.correctionSending : strings.correctionSubmit}
          </button>
        </form>
      )}
    </div>
  );
}
