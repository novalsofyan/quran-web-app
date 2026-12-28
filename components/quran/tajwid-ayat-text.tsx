"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
import type { AyatTextSegment } from "@/lib/quran/tajwid";
import {
  TAJWID_LAWS,
  TAJWID_COLOR_CLASSES,
  TAJWID_SWATCH_CLASSES,
} from "@/lib/quran/tajwid-colors";
import { getTajwidLawContent } from "@/lib/quran/tajwid-content";
import { buildTajwidReportMailto } from "@/lib/quran/tajwid-report";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/client";

interface TajwidAyatTextProps {
  segments: AyatTextSegment[];
  nomorSurat: number;
  namaLatin: string;
  nomorAyat: number;
  /** Kelas font ayat terpilih agar potongan ayat di panel memakai font yang sama. */
  fontClassName: string;
}

interface OpenPanelState {
  segmentText: string;
  lawIndexes: number[];
  /** Posisi popover desktop (diabaikan untuk bottom sheet HP). */
  desktop?: {
    left: number;
    top: number;
    width: number;
    maxHeight: number;
  };
}

const POPOVER_WIDTH = 384;
const POPOVER_MARGIN = 12;
const POPOVER_GAP = 10;

/**
 * Posisi popover desktop relatif viewport. `panelHeight` = tinggi aktual panel
 * bila sudah terukur; bila belum, pakai perkiraan. Selalu dijepit di dalam
 * viewport dan memilih ruang bawah/atas yang cukup.
 */
function computeDesktopPosition(rect: DOMRect, panelHeight: number | null): OpenPanelState["desktop"] {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const width = Math.min(POPOVER_WIDTH, vw - POPOVER_MARGIN * 2);
  let left = rect.left + rect.width / 2 - width / 2;
  left = Math.max(POPOVER_MARGIN, Math.min(left, vw - width - POPOVER_MARGIN));

  const maxHeight = Math.max(160, vh - POPOVER_MARGIN * 2);
  const height = Math.min(panelHeight ?? 360, maxHeight);
  const spaceBelow = vh - rect.bottom - POPOVER_GAP - POPOVER_MARGIN;
  const spaceAbove = rect.top - POPOVER_GAP - POPOVER_MARGIN;

  let top: number;
  if (height <= spaceBelow) {
    top = rect.bottom + POPOVER_GAP;
  } else if (height <= spaceAbove) {
    top = rect.top - POPOVER_GAP - height;
  } else if (spaceBelow >= spaceAbove) {
    top = rect.bottom + POPOVER_GAP;
  } else {
    top = rect.top - POPOVER_GAP - height;
  }
  top = Math.max(POPOVER_MARGIN, Math.min(top, vh - POPOVER_MARGIN - height));
  return { left, top, width, maxHeight };
}

/**
 * Teks ayat berwarna tajwid yang bisa diklik. Setiap huruf berwarna menjadi
 * span fokus-able; area sentuh diperluas lewat pseudo-element (tidak mengubah
 * teks, jarak, ukuran font, atau sambungan huruf Arab). Klik/tap membuka
 * panel: bottom sheet di HP, popover di desktop. Semua penerapan salin/bagikan
 * ayat tetap memakai teks asli dari server (komponen ini tidak mengubahnya).
 */
export default function TajwidAyatText({
  segments,
  nomorSurat,
  namaLatin,
  nomorAyat,
  fontClassName,
}: TajwidAyatTextProps) {
  const locale = useLocale();
  const strings = dictionaries[locale];
  const [panel, setPanel] = useState<OpenPanelState | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const titleId = useId();

  const closePanel = useCallback((restoreFocus = true) => {
    const trigger = triggerRef.current;
    triggerRef.current = null;
    setPanel(null);
    if (restoreFocus && trigger?.isConnected) {
      trigger.focus({ preventScroll: true });
    }
  }, []);

  const isPanelOpen = panel !== null;

  useEffect(() => {
    if (isPanelOpen) closeRef.current?.focus({ preventScroll: true });
  }, [isPanelOpen]);

  useEffect(() => {
    if (!isPanelOpen) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closePanel(true);
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (target && panelRef.current?.contains(target)) return;
      if (
        target instanceof Element &&
        target.closest('[data-tajwid-trigger="true"]')
      ) {
        return;
      }
      closePanel(false);
    };
    const onResize = () => {
      if (!triggerRef.current) return;
      const rect = triggerRef.current.getBoundingClientRect();
      const isDesktop = window.innerWidth >= 640;
      setPanel((current) =>
        current
          ? {
              ...current,
              desktop: isDesktop
                ? computeDesktopPosition(
                    rect,
                    panelRef.current?.getBoundingClientRect().height ?? null,
                  )
                : undefined,
            }
          : current,
      );
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", onResize);
    };
  }, [isPanelOpen, closePanel]);

  const openPanel = (
    segment: AyatTextSegment,
    element: HTMLElement,
  ) => {
    const rect = element.getBoundingClientRect();
    const isDesktop = window.innerWidth >= 640;
    triggerRef.current = element;
    setPanel({
      segmentText: segment.text,
      lawIndexes: segment.lawIndexes,
      desktop: isDesktop
        ? computeDesktopPosition(
            rect,
            panelRef.current?.getBoundingClientRect().height ?? null,
          )
        : undefined,
    });
  };

  // Setelah panel ter-render, ukur tinggi aktualnya dan koreksi posisi agar
  // tidak keluar viewport (konten bisa lebih tinggi dari perkiraan, beda bahasa).
  useEffect(() => {
    if (!isPanelOpen || !panel?.desktop || !panelRef.current || !triggerRef.current) {
      return;
    }
    const rect = triggerRef.current.getBoundingClientRect();
    const height = panelRef.current.getBoundingClientRect().height;
    const next = computeDesktopPosition(rect, height);
    if (
      !next ||
      Math.abs(next.top - panel.desktop.top) > 0.5 ||
      Math.abs(next.left - panel.desktop.left) > 0.5 ||
      Math.abs(next.maxHeight - panel.desktop.maxHeight) > 0.5
    ) {
      setPanel((cur) =>
        cur && cur.desktop && next ? { ...cur, desktop: next } : cur,
      );
    }
  }, [isPanelOpen, panel, locale]);

  const handleClick = (
    event: MouseEvent<HTMLSpanElement>,
    segment: AyatTextSegment,
  ) => {
    openPanel(segment, event.currentTarget);
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLSpanElement>,
    segment: AyatTextSegment,
  ) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openPanel(segment, event.currentTarget);
    }
  };

  const lawContents = panel
    ? panel.lawIndexes
        .map((lawIndex) => {
          const law = TAJWID_LAWS[lawIndex];
          return law ? getTajwidLawContent(law.id) : undefined;
        })
        .filter((c): c is NonNullable<typeof c> => Boolean(c))
    : [];
  const lawNames = lawContents.map((c) => c.name[locale]);

  return (
    <>
      {segments.map((segment, index) => {
        if (segment.color === null || segment.lawIndexes.length === 0) {
          return <span key={index}>{segment.text}</span>;
        }
        const label = `${strings.tajwidLabel}: ${segment.lawIndexes
          .map((lawIndex) => {
            const law = TAJWID_LAWS[lawIndex];
            return law ? getTajwidLawContent(law.id)?.name[locale] : undefined;
          })
          .filter(Boolean)
          .join(", ")}`;
        return (
          <span
            key={index}
            role="button"
            tabIndex={0}
            data-tajwid-trigger="true"
            aria-label={label}
            aria-haspopup="dialog"
            onClick={(event) => handleClick(event, segment)}
            onKeyDown={(event) => handleKeyDown(event, segment)}
            className={`relative inline cursor-pointer rounded-sm after:absolute after:-inset-x-1 after:-inset-y-2 after:content-[''] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 dark:focus-visible:outline-green-300 ${
              TAJWID_COLOR_CLASSES[segment.color]
            }`}
          >
            {segment.text}
          </span>
        );
      })}

      {panel &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="false"
            aria-labelledby={titleId}
            className={
              panel.desktop
                ? "fixed z-[120] overflow-y-auto rounded-3xl border border-green-900/15 bg-white p-5 text-left shadow-2xl dark:border-white/15 dark:bg-neutral-900"
                : "fixed inset-x-0 bottom-0 z-[120] max-h-[75vh] overflow-y-auto rounded-t-3xl border border-b-0 border-green-900/15 bg-white p-5 text-left shadow-2xl dark:border-white/15 dark:bg-neutral-900"
            }
            style={
              panel.desktop
                ? ({
                    left: `${panel.desktop.left}px`,
                    top: `${panel.desktop.top}px`,
                    width: `${panel.desktop.width}px`,
                    maxHeight: `${panel.desktop.maxHeight}px`,
                  } as CSSProperties)
                : undefined
            }
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id={titleId}
                  className="text-base font-bold tracking-tight text-green-950 dark:text-white"
                >
                  {strings.tajwidPanelTitle}
                </h2>
                <p className="mt-0.5 text-xs text-neutral-600 dark:text-neutral-300">
                  QS. {namaLatin} ({nomorSurat}): {nomorAyat}
                </p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={() => closePanel(true)}
                aria-label={strings.tajwidPanelClose}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-green-50 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none dark:text-neutral-300 dark:hover:bg-neutral-800"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <p
              dir="rtl"
              lang="ar"
              className={`${fontClassName} ayat-text-sm mt-3 rounded-2xl bg-green-50 px-4 py-3 text-center text-green-950 dark:bg-neutral-800 dark:text-green-50`}
            >
              {panel.segmentText}
            </p>

            <ul className="mt-4 space-y-3">
              {lawContents.map((content) => (
                <li
                  key={content.id}
                  className="rounded-2xl border border-green-900/10 p-3 dark:border-white/10"
                >
                  <p
                    className={`flex items-center gap-2 text-sm font-bold ${TAJWID_COLOR_CLASSES[content.color]}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${TAJWID_SWATCH_CLASSES[content.color]}`}
                    />
                    {content.name[locale]}
                  </p>
                  <p className="mt-2 text-sm text-neutral-700 dark:text-neutral-200">
                    <span className="font-semibold text-green-900 dark:text-green-300">
                      {strings.tajwidDefinitionLabel}:
                    </span>{" "}
                    {content.definition[locale]}
                  </p>
                  <p className="mt-1 text-sm text-neutral-700 dark:text-neutral-200">
                    <span className="font-semibold text-green-900 dark:text-green-300">
                      {strings.tajwidHowToReadLabel}:
                    </span>{" "}
                    {content.howToRead[locale]}
                  </p>
                </li>
              ))}
            </ul>

            <a
              href={buildTajwidReportMailto({
                nomorSurat,
                namaLatin,
                nomorAyat,
                lawNames,
              })}
              title={strings.tajwidReportNote}
              className="btn-secondary mt-4 w-full text-sm"
            >
              {strings.tajwidReportWrong}
            </a>
            <p className="mt-2 text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
              {strings.tajwidReportNote}
            </p>
          </div>,
          document.body,
        )}
    </>
  );
}
