"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { UIStrings } from "@/lib/i18n/dictionaries";
import { useOnline } from "@/lib/offline/client";
import {
  searchCities,
  type CitySearchResult,
} from "@/lib/shalat/geocoding";
import type { SavedLocation } from "@/lib/shalat/location-storage";

interface LocationPickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (location: SavedLocation) => void;
  onClearManual: () => void;
  canClear: boolean;
  locale: string;
  strings: UIStrings;
}

type SearchStatus = "idle" | "searching" | "done" | "notFound" | "error";

/**
 * Dialog "Ganti lokasi": cari kota lewat Open-Meteo Geocoding API
 * (tombol Cari atau Enter). Pilih hasil → jadwal, kiblat, dan zona waktu
 * langsung diperbarui dan kota disimpan sebagai pilihan user.
 */
export default function LocationPicker({
  open,
  onClose,
  onSelect,
  onClearManual,
  canClear,
  locale,
  strings,
}: LocationPickerProps) {
  const online = useOnline();
  const inputRef = useRef<HTMLInputElement>(null);
  const requestIdRef = useRef(0);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CitySearchResult[]>([]);
  const [status, setStatus] = useState<SearchStatus>("idle");
  const [selected, setSelected] = useState<CitySearchResult | null>(null);

  // Tutup dengan Escape & kunci scroll body saat dialog terbuka.
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  // Fokus ke kolom pencarian saat dialog dibuka.
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    const requestId = ++requestIdRef.current;
    setStatus("searching");
    setResults([]);
    setSelected(null);
    try {
      const found = await searchCities(trimmed, locale);
      if (requestId !== requestIdRef.current) return;
      if (found.length === 0) {
        setStatus("notFound");
        return;
      }
      setResults(found);
      setStatus("done");
    } catch {
      if (requestId !== requestIdRef.current) return;
      setStatus("error");
    }
  };

  const handleSelect = (result: CitySearchResult) => {
    setSelected(result);
    onSelect({
      lat: result.lat,
      lng: result.lng,
      city: result.name,
      country: result.country,
      countryCode: result.countryCode,
      source: "manual",
    });
    onClose();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-green-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="location-dialog-title"
        className="animate-fade-up max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6 dark:bg-neutral-900"
      >
        <div className="flex items-start justify-between gap-4">
          <h2
            id="location-dialog-title"
            className="text-lg font-bold tracking-tight text-green-950 dark:text-white"
          >
            {strings.shalatLocationDialogTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-3 py-1.5 text-sm font-medium text-neutral-600 ring-1 ring-neutral-300 transition hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none dark:text-neutral-300 dark:ring-white/15 dark:hover:bg-neutral-800"
          >
            {strings.shalatClose}
          </button>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
          {strings.shalatSearchHint}
        </p>

        {!online && (
          <p
            role="alert"
            className="mt-3 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200"
          >
            {strings.needsInternet}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-4">
          <label
            htmlFor="location-search"
            className="block text-xs font-semibold tracking-wide text-neutral-500 uppercase dark:text-neutral-400"
          >
            {strings.shalatSearchLabel}
          </label>
          <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
            <input
              ref={inputRef}
              id="location-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoComplete="off"
              placeholder={strings.shalatSearchPlaceholder}
              className="w-full flex-1 rounded-2xl border border-green-900/15 bg-white px-4 py-2.5 text-sm text-neutral-800 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none dark:border-white/15 dark:bg-neutral-800 dark:text-neutral-100"
            />
            <button
              type="submit"
              disabled={status === "searching" || !query.trim() || !online}
              className="btn-primary shrink-0 px-5 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
            >
              {status === "searching"
                ? strings.shalatSearching
                : strings.shalatSearchButton}
            </button>
          </div>
        </form>

        <div className="mt-4" role="status" aria-live="polite">
          {status === "searching" && (
            <p className="text-sm text-neutral-600 dark:text-neutral-300">
              {strings.shalatSearching}
            </p>
          )}
          {status === "notFound" && (
            <p className="rounded-2xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
              {strings.shalatNotFound}
            </p>
          )}
          {status === "error" && (
            <p
              role="alert"
              className="rounded-2xl bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-200"
            >
              {strings.shalatSearchError}
            </p>
          )}
          {status === "done" && results.length > 0 && (
            <>
              <p className="text-xs font-semibold tracking-wide text-neutral-500 uppercase dark:text-neutral-400">
                {strings.shalatSearchResultsLabel}
              </p>
              <ul className="mt-2 space-y-2" aria-label={strings.shalatSearchResultsLabel}>
                {results.map((result) => (
                  <li key={`${result.id}-${result.lat}-${result.lng}`}>
                    <button
                      type="button"
                      onClick={() => handleSelect(result)}
                      aria-pressed={selected?.id === result.id}
                      className="w-full rounded-2xl border border-green-900/15 bg-white px-4 py-3 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-green-600/40 hover:bg-green-50 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:border-white/15 dark:bg-neutral-800 dark:hover:border-green-500/50 dark:hover:bg-neutral-700"
                    >
                      <span className="block text-sm font-semibold text-green-950 dark:text-white">
                        {result.name}
                      </span>
                      <span className="mt-0.5 block text-xs text-neutral-500 dark:text-neutral-400">
                        {[result.admin1, result.country]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {canClear && (
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                onClearManual();
                onClose();
              }}
              className="text-sm font-medium text-neutral-600 underline-offset-4 transition hover:text-green-900 hover:underline focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none dark:text-neutral-300 dark:hover:text-green-200"
            >
              {strings.shalatClearManual}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
