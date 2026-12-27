"use client";

import { useEffect, useState } from "react";
import type { UIStrings } from "@/lib/i18n/dictionaries";
import { qiblaBearing } from "@/lib/shalat/time";
import type { ShalatLocation } from "@/lib/shalat/types";

type CompassStatus = "idle" | "active" | "denied" | "unsupported";

interface CompassOrientationEvent extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

interface DeviceOrientationEventWithPermission {
  requestPermission?: () => Promise<"granted" | "denied">;
}

export default function QiblaCompass({
  location,
  strings,
}: {
  location: ShalatLocation;
  strings: UIStrings;
}) {
  const [status, setStatus] = useState<CompassStatus>("idle");
  const [heading, setHeading] = useState<number | null>(null);
  const bearing = qiblaBearing(location);

  const enableCompass = async () => {
    if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) {
      setStatus("unsupported");
      return;
    }
    const orientationEvent = window.DeviceOrientationEvent as unknown as
      | DeviceOrientationEventWithPermission
      | undefined;
    if (orientationEvent && typeof orientationEvent.requestPermission === "function") {
      try {
        const result = await orientationEvent.requestPermission();
        if (result !== "granted") {
          setStatus("denied");
          return;
        }
      } catch {
        setStatus("denied");
        return;
      }
    }
    setStatus("active");
  };

  useEffect(() => {
    if (status !== "active") return;
    const handleOrientation = (event: Event) => {
      const orientation = event as CompassOrientationEvent;
      if (
        typeof orientation.webkitCompassHeading === "number" &&
        Number.isFinite(orientation.webkitCompassHeading)
      ) {
        setHeading(orientation.webkitCompassHeading);
        return;
      }
      if (
        typeof orientation.alpha === "number" &&
        Number.isFinite(orientation.alpha) &&
        (event.type === "deviceorientationabsolute" || orientation.absolute)
      ) {
        setHeading((360 - orientation.alpha) % 360);
      }
    };
    window.addEventListener("deviceorientationabsolute", handleOrientation);
    window.addEventListener("deviceorientation", handleOrientation);
    return () => {
      window.removeEventListener("deviceorientationabsolute", handleOrientation);
      window.removeEventListener("deviceorientation", handleOrientation);
    };
  }, [status]);

  const dialRotation = heading !== null ? -heading : 0;
  const pointerRotation = bearing - (heading ?? 0);

  return (
    <section
      aria-labelledby="qibla-heading"
      className="rounded-3xl border border-green-900/10 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-neutral-900"
    >
      <h2
        id="qibla-heading"
        className="text-lg font-bold tracking-tight text-green-950 dark:text-white"
      >
        {strings.shalatQiblaTitle}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
        {strings.shalatQiblaDesc}
      </p>

      <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
        <div
          role="img"
          aria-label={strings.shalatQiblaFromNorth(
            String(Math.round(bearing)),
          )}
          className="relative h-44 w-44 shrink-0 rounded-full border-2 border-green-200 bg-green-50 dark:border-white/10 dark:bg-neutral-800"
        >
          {/* Dial kompas: huruf N/E/S/W berputar sesuai arah perangkat. */}
          <div
            className="absolute inset-0 transition-transform duration-200 motion-reduce:transition-none"
            style={{ transform: `rotate(${dialRotation}deg)` }}
            aria-hidden="true"
          >
            <span className="absolute top-1.5 left-1/2 -translate-x-1/2 text-xs font-bold text-green-800 dark:text-green-300">
              N
            </span>
            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-semibold text-neutral-500 dark:text-neutral-400">
              E
            </span>
            <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 text-xs font-semibold text-neutral-500 dark:text-neutral-400">
              S
            </span>
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs font-semibold text-neutral-500 dark:text-neutral-400">
              W
            </span>
          </div>
          {/* Penunjuk arah kiblat (dari utara sejati). */}
          <div
            className="absolute inset-0 transition-transform duration-200 motion-reduce:transition-none"
            style={{ transform: `rotate(${pointerRotation}deg)` }}
            aria-hidden="true"
          >
            <span className="absolute top-1 left-1/2 flex -translate-x-1/2 flex-col items-center">
              <span className="text-lg leading-none text-green-700 dark:text-green-300">
                ▲
              </span>
              <span className="mt-0.5 h-14 w-0.5 rounded-full bg-green-700/70 dark:bg-green-300/70" />
            </span>
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-green-900 shadow-sm dark:bg-neutral-900 dark:text-green-200">
              {Math.round(bearing)}°
            </span>
          </div>
        </div>

        <div className="text-center sm:text-left">
          <p className="text-sm font-semibold text-green-950 dark:text-white">
            {strings.shalatQiblaFromNorth(String(Math.round(bearing)))}
          </p>
          {heading !== null ? (
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
              {strings.shalatCompassActive}
            </p>
          ) : null}
          <div className="mt-4">
            <button
              type="button"
              onClick={enableCompass}
              className="btn-secondary px-4 py-2 text-xs"
            >
              {status === "active"
                ? strings.shalatCompassEnabled
                : strings.shalatCompassEnable}
            </button>
          </div>
          <p
            className="mt-2 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400"
            role="status"
          >
            {status === "denied"
              ? strings.shalatCompassDenied
              : status === "unsupported"
                ? strings.shalatCompassUnsupported
                : heading !== null
                  ? strings.shalatCompassCalibrate
                  : strings.shalatCompassFallback}
          </p>
        </div>
      </div>

      <p className="mt-5 rounded-2xl bg-green-50/70 p-4 text-xs leading-relaxed text-neutral-600 dark:bg-neutral-800/70 dark:text-neutral-300">
        {strings.shalatMagneticNote}
      </p>
    </section>
  );
}
