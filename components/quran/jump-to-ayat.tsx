"use client";

import { useState, type FormEvent } from "react";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/client";

/** Form lompat ke ayat: gulir ke kartu ayat (`#ayat-N`) dan perbarui hash URL. */
export default function JumpToAyat({ jumlahAyat }: { jumlahAyat: number }) {
  const locale = useLocale();
  const strings = dictionaries[locale];
  const [value, setValue] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nomorAyat = Number.parseInt(value, 10);
    if (
      Number.isNaN(nomorAyat) ||
      nomorAyat < 1 ||
      nomorAyat > jumlahAyat
    ) {
      return;
    }
    const target = document.getElementById(`ayat-${nomorAyat}`);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", `#ayat-${nomorAyat}`);
    target.focus({ preventScroll: true });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="animate-fade-up mt-6 flex flex-wrap items-center gap-2"
      style={{ animationDelay: "80ms" }}
    >
      <label
        htmlFor="jump-ayat"
        className="text-sm font-semibold text-green-950 dark:text-white"
      >
        {strings.jumpToVerseLabel}
      </label>
      <input
        id="jump-ayat"
        type="number"
        min={1}
        max={jumlahAyat}
        inputMode="numeric"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={`1–${jumlahAyat}`}
        className="h-9 w-24 rounded-full border border-green-900/15 bg-white px-3 py-0 text-center text-sm text-neutral-800 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none dark:border-white/15 dark:bg-neutral-900 dark:text-neutral-100"
      />
      <button type="submit" className="btn-primary h-9 px-4 py-0 text-sm">
        {strings.jumpToVerseButton}
      </button>
    </form>
  );
}
