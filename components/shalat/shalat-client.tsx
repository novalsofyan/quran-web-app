"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { dictionaries, type UIStrings } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/client";
import {
  DEFAULT_LOCATION,
  type LocationSource,
  type PrayerKey,
  type ShalatLocation,
} from "@/lib/shalat/types";
import {
  DEFAULT_METHOD,
  INDONESIA_DEFAULT_METHOD,
  PRAYER_METHODS,
  computeNextDayFajr,
  computePrayerTimes,
  formatCountdown,
  formatLongDate,
  formatTime,
  isIndonesiaLocation,
  lookupTimeZone,
  type PrayerMethod,
} from "@/lib/shalat/time";
import {
  clearSavedLocation,
  readSavedLocation,
  writeSavedLocation,
  type SavedLocation,
} from "@/lib/shalat/location-storage";
import { formatPlace } from "@/lib/shalat/display";
import { reverseGeocodeGps } from "@/lib/shalat/reverse-geocode";
import QiblaCompass from "./qibla-compass";
import LocationPicker from "./location-picker";

const DISPLAY_PRAYERS: PrayerKey[] = [
  "fajr",
  "sunrise",
  "dhuhr",
  "asr",
  "maghrib",
  "isha",
];

const COUNTED_PRAYERS: PrayerKey[] = [
  "fajr",
  "dhuhr",
  "asr",
  "maghrib",
  "isha",
];

const GPS_TIMEOUT_MS = 10_000;

const subscribeNoop = () => () => {};
const getMountedClient = () => true;
const getMountedServer = () => false;

type GpsStatus = "idle" | "loading" | "denied" | "timeout" | "error";

function sourceLabel(source: LocationSource, strings: UIStrings): string {
  switch (source) {
    case "manual":
      return strings.shalatSourceManual;
    case "gps":
      return strings.shalatSourceGps;
    case "ip":
      return strings.shalatSourceIp;
    default:
      return strings.shalatSourceDefault;
  }
}

function prayerLabel(key: PrayerKey, strings: UIStrings): string {
  switch (key) {
    case "fajr":
      return strings.shalatFajr;
    case "sunrise":
      return strings.shalatSunrise;
    case "dhuhr":
      return strings.shalatDhuhr;
    case "asr":
      return strings.shalatAsr;
    case "maghrib":
      return strings.shalatMaghrib;
    default:
      return strings.shalatIsha;
  }
}

function findNextPrayer(
  schedule: Record<PrayerKey, Date>,
  location: ShalatLocation,
  method: PrayerMethod,
  now: Date,
): { key: PrayerKey; time: Date } {
  for (const key of COUNTED_PRAYERS) {
    if (schedule[key].getTime() > now.getTime()) {
      return { key, time: schedule[key] };
    }
  }
  return {
    key: "fajr",
    time: computeNextDayFajr(location, method, now),
  };
}

export default function ShalatClient({
  ipLocation,
}: {
  ipLocation: ShalatLocation | null;
}) {
  const locale = useLocale();
  const strings = dictionaries[locale];

  // `mounted` = false di server/hidrasi (tampil Jakarta "Default"), true
  // setelah mount di client sehingga lokasi tersimpan/IP bisa dibaca tanpa
  // hydration mismatch.
  const mounted = useSyncExternalStore(
    subscribeNoop,
    getMountedClient,
    getMountedServer,
  );

  // null = ikuti default lokasi (Kemenag RI untuk Indonesia, Singapore
  // untuk luar Indonesia). Pilihan manual user diutamakan.
  const [methodChoice, setMethodChoice] = useState<PrayerMethod | null>(null);
  // Waktu dibaca setelah mount (bukan saat prerender) agar halaman tetap
  // bisa di-prerender dengan aman.
  const [now, setNow] = useState<Date | null>(null);
  const [gpsStatus, setGpsStatus] = useState<GpsStatus>("idle");
  const [pickerOpen, setPickerOpen] = useState(false);

  // undefined = belum diubah, null = dihapus, objek = kota/GPS tersimpan.
  const [storedOverride, setStoredOverride] = useState<
    SavedLocation | null | undefined
  >(undefined);
  // Batalkan hasil reverse geocode GPS lama bila user memilih lokasi lain.
  const gpsRequestRef = useRef(0);

  const initialStored = useMemo(
    () => (mounted ? readSavedLocation() : null),
    [mounted],
  );
  const storedLocation =
    storedOverride !== undefined ? storedOverride : initialStored;

  // Prioritas: lokasi tersimpan (kota pilihan / GPS) > IP > Jakarta default.
  const location: ShalatLocation = storedLocation
    ? { ...storedLocation, source: storedLocation.source }
    : ipLocation ?? DEFAULT_LOCATION;

  useEffect(() => {
    if (!mounted) return;
    const tick = () => setNow(new Date());
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [mounted]);

  const timeZone = lookupTimeZone(location.lat, location.lng);
  const defaultMethod = isIndonesiaLocation(location)
    ? INDONESIA_DEFAULT_METHOD
    : DEFAULT_METHOD;
  const method = methodChoice ?? defaultMethod;
  const ready = mounted && now !== null;
  const schedule = now ? computePrayerTimes(location, method, now) : null;

  // Hitung waktu shalat berikutnya (setelah Isya → Subuh besok).
  const nextPrayer =
    schedule && now ? findNextPrayer(schedule, location, method, now) : null;
  const countdownMs =
    nextPrayer && now ? nextPrayer.time.getTime() - now.getTime() : 0;

  const saveStored = (next: SavedLocation | null) => {
    if (next) {
      writeSavedLocation(next);
    } else {
      clearSavedLocation();
    }
    setStoredOverride(next);
  };

  const handleGps = () => {
    setGpsStatus("loading");
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setGpsStatus("error");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const requestId = ++gpsRequestRef.current;
        // Jadwal & kiblat langsung memakai koordinat, tidak menunggu nama.
        saveStored({
          lat,
          lng,
          city: "",
          country: "",
          countryCode: "",
          source: "gps",
        });
        setGpsStatus("idle");

        // Nama lokasi hanya untuk koordinat GPS yang baru didapat.
        void reverseGeocodeGps(lat, lng, locale).then((place) => {
          if (requestId !== gpsRequestRef.current || !place) return;
          setStoredOverride((current) => {
            if (!current || current.source !== "gps") return current;
            const resolved: SavedLocation = {
              lat,
              lng,
              locality: place.locality,
              city: place.city,
              subdivision: place.subdivision,
              country: place.country,
              countryCode: place.countryCode,
              source: "gps",
            };
            writeSavedLocation(resolved);
            return resolved;
          });
        });
      },
      (error) => {
        setGpsStatus(
          error.code === error.PERMISSION_DENIED
            ? "denied"
            : error.code === error.TIMEOUT
              ? "timeout"
              : "error",
        );
      },
      {
        enableHighAccuracy: true,
        timeout: GPS_TIMEOUT_MS,
        maximumAge: 0,
      },
    );
  };

  const handleManualSelect = (saved: SavedLocation) => {
    gpsRequestRef.current += 1;
    saveStored(saved);
  };

  const handleClearManual = () => {
    gpsRequestRef.current += 1;
    saveStored(null);
  };

  // GPS tampil sebagai nama hasil BigDataCloud (bagian kosong/dobel
  // dilewati), atau "Lokasiku" + koordinat bila gagal/timeout.
  const placeName = formatPlace(location, locale, strings.shalatGpsPlace);
  const gpsMessage =
    gpsStatus === "loading"
      ? strings.shalatGpsLoading
      : gpsStatus === "denied"
        ? strings.shalatGpsDenied
        : gpsStatus === "timeout"
          ? strings.shalatGpsTimeout
          : gpsStatus === "error"
            ? strings.shalatGpsError
            : "";

  return (
    <div className="space-y-5">
      <header className="animate-fade-up">
        <p className="text-xs font-semibold tracking-widest text-green-700 uppercase dark:text-green-400">
          {strings.shalatEyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-green-950 sm:text-4xl dark:text-white">
          {strings.shalatPageTitle}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
          {strings.shalatPageSubtitle}
        </p>
      </header>

      {/* Informasi lokasi selalu terlihat di atas jadwal. */}
      <section
        aria-labelledby="shalat-location-heading"
        className="rounded-3xl border border-green-900/10 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-neutral-900"
      >
        <p
          id="shalat-location-heading"
          className="text-base font-bold text-green-950 sm:text-lg dark:text-white"
        >
          {strings.shalatLocationFor(placeName)}
        </p>
        <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-300">
          {timeZone}
          {now ? ` · ${formatLongDate(now, timeZone, locale)}` : null}
        </p>
        <p className="mt-1 text-xs font-medium tracking-wide text-green-700 uppercase dark:text-green-300">
          {strings.shalatSourcePrefix}: {sourceLabel(location.source, strings)}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleGps}
            disabled={gpsStatus === "loading"}
            className="btn-primary px-4 py-2 text-xs disabled:cursor-wait disabled:opacity-60"
          >
            {gpsStatus === "loading"
              ? strings.shalatGpsLoading
              : strings.shalatUseGps}
          </button>
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="btn-secondary px-4 py-2 text-xs"
          >
            {strings.shalatChangeLocation}
          </button>
          <Link href="/privacy" className="link-text text-xs">
            {strings.shalatPrivacyLink}
          </Link>
        </div>
        {gpsMessage && (
          <p
            role={gpsStatus === "loading" ? "status" : "alert"}
            className="mt-3 text-xs leading-relaxed text-amber-800 dark:text-amber-200"
          >
            {gpsMessage}
          </p>
        )}
        <p className="mt-3 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
          {strings.shalatGpsNotSavedNote}
        </p>
      </section>

      {/* Jadwal shalat + hitung mundur. */}
      <section
        aria-labelledby="shalat-schedule-heading"
        className="rounded-3xl border border-green-900/10 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-neutral-900"
        aria-busy={!ready}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2
            id="shalat-schedule-heading"
            className="text-lg font-bold tracking-tight text-green-950 dark:text-white"
          >
            {strings.shalatToday}
          </h2>
          <div className="flex items-center gap-2">
            <label
              htmlFor="shalat-method"
              className="text-xs font-semibold tracking-wide text-neutral-500 uppercase dark:text-neutral-400"
            >
              {strings.shalatMethodLabel}
            </label>
            <select
              id="shalat-method"
              value={method}
              onChange={(event) =>
                setMethodChoice(event.target.value as PrayerMethod)
              }
              className="rounded-xl border border-green-900/15 bg-white px-3 py-2 text-sm text-neutral-800 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none dark:border-white/15 dark:bg-neutral-800 dark:text-neutral-100"
            >
              {PRAYER_METHODS.map((item) => (
                <option key={item} value={item}>
                  {strings.shalatMethods[item]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {!ready || !schedule || !now || !nextPrayer ? (
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {DISPLAY_PRAYERS.map((key) => (
              <div
                key={key}
                className="h-16 animate-pulse rounded-2xl bg-green-100 dark:bg-neutral-800"
              />
            ))}
          </div>
        ) : (
          <>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {DISPLAY_PRAYERS.map((key) => {
                const isNext = key === nextPrayer.key;
                return (
                  <li
                    key={key}
                    className={`flex items-center justify-between gap-3 rounded-2xl px-4 py-3 ${
                      isNext
                        ? "bg-green-700 text-white shadow-sm"
                        : "bg-green-50 text-green-950 dark:bg-neutral-800 dark:text-green-50"
                    }`}
                  >
                    <span className="text-sm font-semibold">
                      {prayerLabel(key, strings)}
                    </span>
                    <span className="text-base font-bold tabular-nums">
                      {formatTime(schedule[key], timeZone, locale)}
                    </span>
                  </li>
                );
              })}
            </ul>

            <div
              className="mt-5 rounded-2xl bg-green-900 px-5 py-4 text-white"
              role="status"
              aria-live="polite"
            >
              <p className="text-xs font-semibold tracking-widest text-green-300 uppercase">
                {strings.shalatNextPrayer}
              </p>
              <p className="mt-1 text-lg font-bold">
                {prayerLabel(nextPrayer.key, strings)}{" "}
                <span className="font-medium text-green-200">
                  · {formatTime(nextPrayer.time, timeZone, locale)}
                </span>
              </p>
              <p className="mt-1 text-sm text-green-100 tabular-nums">
                {strings.shalatCountdown}: {formatCountdown(countdownMs)}
              </p>
            </div>
          </>
        )}
      </section>

      <QiblaCompass location={location} strings={strings} />

      {pickerOpen && (
        <LocationPicker
          open
          onClose={() => setPickerOpen(false)}
          onSelect={handleManualSelect}
          onClearManual={handleClearManual}
          canClear={Boolean(storedLocation)}
          locale={locale}
          strings={strings}
        />
      )}
    </div>
  );
}
