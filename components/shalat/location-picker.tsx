"use client";

import { useEffect, useRef, useState } from "react";
import type { UIStrings } from "@/lib/i18n/dictionaries";
import {
  extractPlaceName,
  hasGoogleMapsKey,
  loadGoogleMaps,
  reverseGeocode,
} from "@/lib/shalat/google-maps";
import { localeToIntl } from "@/lib/shalat/time";
import { DEFAULT_LOCATION } from "@/lib/shalat/types";
import type { SavedManualLocation } from "@/lib/shalat/location-storage";

interface LocationPickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (location: SavedManualLocation) => void;
  onClearManual: () => void;
  canClear: boolean;
  locale: string;
  strings: UIStrings;
}

/**
 * Dialog "Ganti lokasi": Google Maps Places Autocomplete + pin (klik peta
 * atau seret marker). Peta & script Google baru dimuat saat dialog dibuka.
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
  const inputRef = useRef<HTMLInputElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapError, setMapError] = useState<string | null>(() =>
    hasGoogleMapsKey() ? null : "unavailable",
  );
  const [selected, setSelected] = useState<SavedManualLocation | null>(null);
  const [geocoding, setGeocoding] = useState(false);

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

  // Muat Google Maps hanya saat dialog dibuka.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    let autocomplete: google.maps.places.Autocomplete | null = null;
    let map: google.maps.Map | null = null;
    let marker: google.maps.Marker | null = null;
    const listeners: google.maps.MapsEventListener[] = [];

    if (!hasGoogleMapsKey()) return;

    const language = localeToIntl(locale);
    loadGoogleMaps(language)
      .then((googleMaps) => {
        if (cancelled || !inputRef.current || !mapRef.current) return;
        const { maps } = googleMaps;
        map = new maps.Map(mapRef.current, {
          center: { lat: DEFAULT_LOCATION.lat, lng: DEFAULT_LOCATION.lng },
          zoom: 5,
          streetViewControl: false,
          mapTypeControl: false,
          fullscreenControl: false,
        });
        marker = new maps.Marker({
          map,
          position: map.getCenter(),
          draggable: true,
          visible: false,
        });

        const choosePoint = async (lat: number, lng: number) => {
          if (!map || !marker) return;
          marker.setPosition({ lat, lng });
          marker.setVisible(true);
          map.panTo({ lat, lng });
          setGeocoding(true);
          const name = await reverseGeocode(lat, lng, language);
          if (cancelled) return;
          setSelected({
            lat,
            lng,
            city: name?.city ?? "",
            country: name?.country ?? "",
          });
          setGeocoding(false);
        };

        autocomplete = new maps.places.Autocomplete(inputRef.current, {
          fields: ["geometry", "address_components", "formatted_address", "name"],
        });
        listeners.push(
          autocomplete.addListener("place_changed", () => {
            const place = autocomplete?.getPlace();
            const point = place?.geometry?.location;
            if (!point || !map || !marker) return;
            const lat = point.lat();
            const lng = point.lng();
            marker.setPosition({ lat, lng });
            marker.setVisible(true);
            map.setCenter({ lat, lng });
            map.setZoom(13);
            const name = extractPlaceName(place?.address_components);
            setSelected({
              lat,
              lng,
              city: name.city,
              country: name.country,
            });
          }),
        );

        listeners.push(
          marker.addListener("dragend", () => {
            const position = marker?.getPosition();
            if (!position) return;
            void choosePoint(position.lat(), position.lng());
          }),
        );

        listeners.push(
          map.addListener("click", (event: google.maps.MapMouseEvent) => {
            if (!event.latLng) return;
            void choosePoint(event.latLng.lat(), event.latLng.lng());
          }),
        );
      })
      .catch(() => {
        if (!cancelled) setMapError("unavailable");
      });

    return () => {
      cancelled = true;
      listeners.forEach((listener) => listener.remove());
      autocomplete = null;
      map = null;
      marker = null;
    };
  }, [open, locale]);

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
        className="max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6 dark:bg-neutral-900"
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
            autoFocus
            className="rounded-full px-3 py-1.5 text-sm font-medium text-neutral-600 ring-1 ring-neutral-300 transition hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none dark:text-neutral-300 dark:ring-white/15 dark:hover:bg-neutral-800"
          >
            {strings.shalatClose}
          </button>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
          {strings.shalatMapPinHint}
        </p>

        {mapError ? (
          <p
            role="alert"
            className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm leading-relaxed text-amber-900 dark:bg-amber-950/40 dark:text-amber-200"
          >
            {mapError === "unavailable"
              ? strings.shalatMapLoadError
              : mapError}
          </p>
        ) : (
          <>
            <label
              htmlFor="location-search"
              className="mt-4 block text-xs font-semibold tracking-wide text-neutral-500 uppercase dark:text-neutral-400"
            >
              {strings.shalatMapSearchLabel}
            </label>
            <input
              ref={inputRef}
              id="location-search"
              type="text"
              autoComplete="off"
              placeholder={strings.shalatMapSearchPlaceholder}
              className="mt-1.5 w-full rounded-2xl border border-green-900/15 bg-white px-4 py-2.5 text-sm text-neutral-800 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none dark:border-white/15 dark:bg-neutral-800 dark:text-neutral-100"
            />
            <div
              ref={mapRef}
              className="mt-3 h-64 w-full rounded-2xl bg-green-50 dark:bg-neutral-800"
              aria-label={strings.shalatMapSearchLabel}
            />
            <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
              {strings.shalatMapAttribution}{" "}
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="link-text"
              >
                Google Privacy Policy
              </a>{" "}
              ·{" "}
              <a
                href="https://policies.google.com/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="link-text"
              >
                Google Terms of Service
              </a>
            </p>

            {selected && (
              <p
                className="mt-3 text-sm font-medium text-green-900 dark:text-green-200"
                role="status"
              >
                {geocoding
                  ? strings.shalatMapSearching
                  : `${strings.shalatMapSelected}: ${selected.city || `${selected.lat.toFixed(4)}, ${selected.lng.toFixed(4)}`}${selected.country ? `, ${selected.country}` : ""}`}
              </p>
            )}
          </>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          {canClear ? (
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
          ) : (
            <span />
          )}
          <button
            type="button"
            disabled={!selected || geocoding || Boolean(mapError)}
            onClick={() => {
              if (!selected) return;
              onSelect(selected);
              onClose();
            }}
            className="btn-primary px-5 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            {strings.shalatMapSave}
          </button>
        </div>
      </div>
    </div>
  );
}
