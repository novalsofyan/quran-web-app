"use client";

import { useId, useMemo, useState, type FormEvent } from "react";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/client";
import type { JuzSegment } from "@/lib/quran/juz";

interface JuzJumpToAyatProps {
  ranges: Array<
    JuzSegment & { namaLatin: string }
  >;
}

/**
 * Lompat ke ayat di halaman juz: pilih surah dalam juz + nomor ayat.
 * Menyimpan target sebagai surah+ayat (`#ayat-{surat}-{ayat}`) — halaman
 * juz memuat banyak surah sehingga id ayat polos akan bentrok.
 */
export default function JuzJumpToAyat({ ranges }: JuzJumpToAyatProps) {
  const locale = useLocale();
  const strings = dictionaries[locale];
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const surahId = `juz-jump-surah-${uid}`;
  const ayatId = `juz-jump-ayat-${uid}`;
  const [nomorSurat, setNomorSurat] = useState(ranges[0]?.nomorSurat ?? 1);
  const [value, setValue] = useState("");

  const range = useMemo(
    () => ranges.find((r) => r.nomorSurat === nomorSurat) ?? ranges[0],
    [ranges, nomorSurat],
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!range) return;
    const nomorAyat = Number.parseInt(value, 10);
    if (
      Number.isNaN(nomorAyat) ||
      nomorAyat < range.fromAyat ||
      nomorAyat > range.toAyat
    ) {
      return;
    }
    const target = document.getElementById(
      `ayat-${range.nomorSurat}-${nomorAyat}`,
    );
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(
      null,
      "",
      `#ayat-${range.nomorSurat}-${nomorAyat}`,
    );
    target.focus({ preventScroll: true });
  };

  if (!range) return null;

  return (
    <form
      onSubmit={handleSubmit}
      className="animate-fade-up mt-6 flex flex-wrap items-center gap-2"
      style={{ animationDelay: "80ms" }}
    >
      <label
        htmlFor={surahId}
        className="text-sm font-semibold text-green-950 dark:text-white"
      >
        {strings.juzJumpSurahLabel}
      </label>
      <select
        id={surahId}
        value={range.nomorSurat}
        onChange={(e) => {
          setNomorSurat(Number.parseInt(e.target.value, 10));
          setValue("");
        }}
        className="h-9 max-w-44 rounded-full border border-green-900/15 bg-white px-3 py-0 text-sm text-neutral-800 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none dark:border-white/15 dark:bg-neutral-900 dark:text-neutral-100"
      >
        {ranges.map((r) => (
          <option key={r.nomorSurat} value={r.nomorSurat}>
            {r.nomorSurat}. {r.namaLatin}
          </option>
        ))}
      </select>
      <label
        htmlFor={ayatId}
        className="text-sm font-semibold text-green-950 dark:text-white"
      >
        {strings.jumpToVerseLabel}
      </label>
      <input
        id={ayatId}
        type="number"
        min={range.fromAyat}
        max={range.toAyat}
        inputMode="numeric"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={`${range.fromAyat}–${range.toAyat}`}
        className="h-9 w-24 rounded-full border border-green-900/15 bg-white px-3 py-0 text-center text-sm text-neutral-800 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none dark:border-white/15 dark:bg-neutral-900 dark:text-neutral-100"
      />
      <button type="submit" className="btn-primary h-9 px-4 py-0 text-sm">
        {strings.jumpToVerseButton}
      </button>
    </form>
  );
}
