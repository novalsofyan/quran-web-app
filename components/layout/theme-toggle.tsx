"use client";

import type { ReactNode } from "react";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/client";
import {
  setThemePreference,
  useThemePreference,
  type ThemePreference,
} from "@/lib/theme";

const OPTIONS: ThemePreference[] = ["system", "light", "dark"];
const OPTION_SIZE = 32;

function OptionIcon({
  option,
  active,
}: {
  option: ThemePreference;
  active: boolean;
}) {
  const className = `h-4 w-4 transition-transform duration-200 ease-out motion-reduce:transition-none ${
    active ? "scale-110" : "scale-100"
  }`;
  let icon: ReactNode;
  if (option === "system") {
    icon = (
      <>
        <rect x="3" y="4" width="18" height="12" rx="2" />
        <path d="M8 20h8" />
        <path d="M12 16v4" />
      </>
    );
  } else if (option === "light") {
    icon = (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2" />
        <path d="M12 20v2" />
        <path d="m4.93 4.93 1.41 1.41" />
        <path d="m17.66 17.66 1.41 1.41" />
        <path d="M2 12h2" />
        <path d="M20 12h2" />
        <path d="m6.34 17.66-1.41 1.41" />
        <path d="m19.07 4.93-1.41 1.41" />
      </>
    );
  } else {
    icon = <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z" />;
  }
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {icon}
    </svg>
  );
}

/**
 * Pilihan tema 3 mode: ikut perangkat, terang, gelap. Indikator aktif digeser
 * dengan transform agar animasi halus dan ringan (tanpa layout/repaint berat).
 */
export default function ThemeToggle() {
  const locale = useLocale();
  const strings = dictionaries[locale];
  const preference = useThemePreference();
  const activeIndex = Math.max(0, OPTIONS.indexOf(preference));

  const labelFor = (option: ThemePreference) => {
    if (option === "system") return strings.themeSystem;
    if (option === "light") return strings.themeLight;
    return strings.themeDark;
  };

  return (
    <div
      role="group"
      aria-label={strings.themeLabel}
      className="relative inline-flex shrink-0 items-center rounded-full bg-white/10 p-1 ring-1 ring-white/15"
    >
      <span
        aria-hidden="true"
        className="absolute top-1 left-1 h-8 w-8 rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.18)] transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform motion-reduce:transition-none"
        style={{
          transform: `translate3d(${activeIndex * OPTION_SIZE}px, 0, 0)`,
        }}
      />
      {OPTIONS.map((option) => {
        const active = preference === option;
        const label = labelFor(option);
        return (
          <button
            key={option}
            type="button"
            onClick={() => setThemePreference(option)}
            aria-label={label}
            aria-pressed={active}
            title={label}
            className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:outline-none motion-reduce:transition-none ${
              active
                ? "text-green-900"
                : "text-green-100 hover:text-white"
            }`}
          >
            <OptionIcon option={option} active={active} />
          </button>
        );
      })}
    </div>
  );
}
