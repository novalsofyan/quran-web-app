"use client";

import { useId, useMemo, useState, type FormEvent } from "react";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/client";
import type { JuzSegment } from "@/lib/quran/juz";
import SelectMenu from "@/components/ui/select-menu";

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
  const surahLabelId = `juz-jump-surah-label-${uid}`;
  const surahSelectId = `juz-jump-surah-${uid}`;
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
      className="animate-fade-up mt-6 grid gap-3 sm:flex sm:flex-wrap sm:items-end"
      style={{ animationDelay: "80ms" }}
    >
      <div className="flex min-w-0 flex-col gap-1.5">
        <span
          id={surahLabelId}
          className="text-xs font-semibold tracking-wide text-green-900 uppercase dark:text-green-300"
        >
          {strings.juzJumpSurahLabel}
        </span>
        <SelectMenu
          id={surahSelectId}
          value={String(range.nomorSurat)}
          onChange={(value) => {
            setNomorSurat(Number.parseInt(value, 10));
            setValue("");
          }}
          options={ranges.map((r) => ({
            value: String(r.nomorSurat),
            label: `${r.nomorSurat}. ${r.namaLatin}`,
          }))}
          labeledBy={surahLabelId}
        />
      </div>
      <div className="flex min-w-0 flex-col gap-1.5">
        <label
          htmlFor={ayatId}
          className="text-xs font-semibold tracking-wide text-green-900 uppercase dark:text-green-300"
        >
          {strings.jumpToVerseLabel}
        </label>
        <div className="flex items-center gap-2">
          <input
            id={ayatId}
            type="number"
            min={range.fromAyat}
            max={range.toAyat}
            inputMode="numeric"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={`${range.fromAyat}–${range.toAyat}`}
            className="h-10 w-24 rounded-full border border-green-900/15 bg-white px-3 py-0 text-center text-sm text-neutral-800 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none dark:border-white/15 dark:bg-neutral-900 dark:text-neutral-100"
          />
          <button type="submit" className="btn-primary h-10 px-4 py-0 text-sm">
            {strings.jumpToVerseButton}
          </button>
        </div>
      </div>
    </form>
  );
}
