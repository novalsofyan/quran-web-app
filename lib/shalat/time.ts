// Perhitungan jadwal shalat di client memakai library `adhan` (tanpa API
// jadwal). Zona waktu selalu mengikuti koordinat lokasi (tz-lookup), bukan
// zona waktu perangkat.

import {
  CalculationMethod,
  Coordinates,
  Madhab,
  PrayerTimes,
  Qibla,
  Rounding,
  type CalculationParameters,
} from "adhan";
import tzlookup from "tz-lookup";
import type { PrayerKey, ShalatLocation } from "./types";

export const PRAYER_METHODS = [
  "KemenagRI",
  "Singapore",
  "MuslimWorldLeague",
  "Egyptian",
  "Karachi",
  "UmmAlQura",
  "Dubai",
  "MoonsightingCommittee",
  "NorthAmerica",
  "Kuwait",
  "Qatar",
  "Tehran",
  "Turkey",
] as const;

export type PrayerMethod = (typeof PRAYER_METHODS)[number];

export const DEFAULT_METHOD: PrayerMethod = "Singapore";
export const INDONESIA_DEFAULT_METHOD: PrayerMethod = "KemenagRI";

/** Parameter Kemenag RI (perkiraan): adhan tidak punya presetnya. */
export function getCalculationParameters(
  method: PrayerMethod,
): CalculationParameters {
  if (method === "KemenagRI") {
    const params = CalculationMethod.Other();
    params.fajrAngle = 20;
    params.ishaAngle = 18;
    params.madhab = Madhab.Shafi;
    params.rounding = Rounding.Up;
    params.methodAdjustments = {
      fajr: 2,
      sunrise: -2,
      dhuhr: 2,
      asr: 2,
      maghrib: 2,
      isha: 2,
    };
    return params;
  }
  return CalculationMethod[method]();
}

const INDONESIA_COUNTRIES = new Set(["id", "indonesia", "インドネシア"]);
const INDONESIA_TIMEZONES = new Set([
  "Asia/Jakarta",
  "Asia/Pontianak",
  "Asia/Makassar",
  "Asia/Jayapura",
]);

/** Deteksi lokasi Indonesia dari negara atau zona waktu lokasi. */
export function isIndonesiaLocation(location: ShalatLocation): boolean {
  if (location.countryCode?.trim().toUpperCase() === "ID") return true;
  const country = location.country.trim().toLowerCase();
  if (INDONESIA_COUNTRIES.has(country)) return true;
  return INDONESIA_TIMEZONES.has(
    lookupTimeZone(location.lat, location.lng),
  );
}

export interface DayPrayerTimes {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
}

export type PrayerTimesMap = Record<PrayerKey, Date>;

export function lookupTimeZone(lat: number, lng: number): string {
  try {
    const zone = tzlookup(lat, lng);
    return zone || "UTC";
  } catch {
    return "UTC";
  }
}

/** Komponen tanggal kalender (Y/M/D) pada zona waktu tertentu. */
export function zonedDateParts(
  date: Date,
  timeZone: string,
): { year: number; month: number; day: number } {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(date);
    const get = (type: string) =>
      Number.parseInt(parts.find((part) => part.type === type)?.value ?? "", 10);
    const year = get("year");
    const month = get("month");
    const day = get("day");
    if (Number.isFinite(year) && Number.isFinite(month) && Number.isFinite(day)) {
      return { year, month, day };
    }
  } catch {
    // Zona waktu tidak dikenali: pakai tanggal perangkat.
  }
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
  };
}

/**
 * Tanggal acuan untuk adhan: komponen lokalnya sama dengan tanggal kalender
 * di zona lokasi, agar perhitungan memakai hari yang benar di lokasi itu.
 * Hasil adhan berupa instan absolut (UTC) sehingga diformat ulang dengan
 * zona waktu lokasi.
 */
function referenceDate(
  parts: { year: number; month: number; day: number },
  offsetDays = 0,
): Date {
  const utc = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + offsetDays));
  return new Date(
    utc.getUTCFullYear(),
    utc.getUTCMonth(),
    utc.getUTCDate(),
    12,
    0,
    0,
  );
}

function computeForDate(
  location: ShalatLocation,
  method: PrayerMethod,
  date: Date,
): PrayerTimesMap {
  const coordinates = new Coordinates(location.lat, location.lng);
  const params = getCalculationParameters(method);
  const times = new PrayerTimes(coordinates, date, params);
  return {
    fajr: times.fajr,
    sunrise: times.sunrise,
    dhuhr: times.dhuhr,
    asr: times.asr,
    maghrib: times.maghrib,
    isha: times.isha,
  };
}

export function computePrayerTimes(
  location: ShalatLocation,
  method: PrayerMethod,
  now: Date = new Date(),
): PrayerTimesMap {
  const timeZone = lookupTimeZone(location.lat, location.lng);
  const parts = zonedDateParts(now, timeZone);
  return computeForDate(location, method, referenceDate(parts));
}

/** Subuh hari berikutnya (dipakai setelah waktu Isya). */
export function computeNextDayFajr(
  location: ShalatLocation,
  method: PrayerMethod,
  now: Date = new Date(),
): Date {
  const timeZone = lookupTimeZone(location.lat, location.lng);
  const parts = zonedDateParts(now, timeZone);
  const next = referenceDate(parts, 1);
  return computeForDate(location, method, next).fajr;
}

/**
 * Arah kiblat dalam derajat searah jarum jam dari utara sejati menuju Ka'bah.
 * `adhan` memakai koordinat Ka'bah 21.4225241° LU, 39.8261818° BT dan rumus
 * great-circle awal yang ekuivalen dengan
 * atan2(sin Δλ cos φ₂, cos φ₁ sin φ₂ − sin φ₁ cos φ₂ cos Δλ).
 * Hasil terverifikasi: Jakarta 295.15°, Tokyo 293.00°, New York 58.48°.
 */
export function qiblaBearing(location: ShalatLocation): number {
  return Qibla(new Coordinates(location.lat, location.lng));
}

export function localeToIntl(locale: string): string {
  if (locale === "id") return "id-ID";
  if (locale === "ja") return "ja-JP";
  return "en-US";
}

export function formatTime(
  date: Date,
  timeZone: string,
  locale: string,
): string {
  try {
    return new Intl.DateTimeFormat(localeToIntl(locale), {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(date);
  } catch {
    return "--:--";
  }
}

export function formatLongDate(
  date: Date,
  timeZone: string,
  locale: string,
): string {
  try {
    return new Intl.DateTimeFormat(localeToIntl(locale), {
      timeZone,
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);
  } catch {
    return date.toDateString();
  }
}

export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}
