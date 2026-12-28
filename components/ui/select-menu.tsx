"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import {
  computeSelectMenuPosition,
  type SelectMenuPosition,
} from "./select-menu-position";

export interface SelectOption<T extends string> {
  value: T;
  label: string;
}

interface SelectMenuProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: SelectOption<T>[];
  labeledBy: string;
  id?: string;
}

function measureMenuPosition(trigger: HTMLElement): SelectMenuPosition {
  return computeSelectMenuPosition(
    trigger.getBoundingClientRect(),
    window.innerWidth,
    window.innerHeight,
  );
}

/**
 * Dropdown custom bertema hijau (pengganti <select> bawaan browser).
 *
 * Posisi menu dihitung terhadap viewport dan dirender lewat portal ke
 * `document.body`, sehingga tidak terpotong oleh parent yang punya
 * `overflow`/`transform`/stacking context sendiri, tidak bertabrakan dengan
 * teks di bawah trigger, dan otomatis flip ke atas bila ruang bawah kurang.
 * Mendukung keyboard: ArrowUp/ArrowDown/Home/End/Enter/Space/Escape/Tab,
 * ketik huruf untuk lompat ke opsi, dan klik di luar untuk menutup.
 */
export default function SelectMenu<T extends string>({
  value,
  onChange,
  options,
  labeledBy,
  id,
}: SelectMenuProps<T>) {
  const autoId = useId();
  const triggerId = id ?? `${autoId}-trigger`;
  const listboxId = `${autoId}-listbox`;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxRef = useRef<HTMLUListElement>(null);
  const optionRefs = useRef<Array<HTMLLIElement | null>>([]);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<SelectMenuPosition | null>(null);
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const [activeIndex, setActiveIndex] = useState(selectedIndex);

  const selected = options[selectedIndex] ?? options[0];

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    // Bila trigger sudah keluar layar, tutup menu agar tidak melayang.
    if (rect.bottom < 0 || rect.top > window.innerHeight) {
      setOpen(false);
      return;
    }
    setPosition(measureMenuPosition(triggerRef.current));
  }, []);

  // Tutup menu dengan klik di luar (root trigger maupun listbox portal)
  // dan Escape dari mana pun saat fokus berada di menu.
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (rootRef.current?.contains(target)) return;
      if (listboxRef.current?.contains(target)) return;
      setOpen(false);
    };
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  // Reposisi saat halaman digulir/diubah ukurannya selama menu terbuka.
  useEffect(() => {
    if (!open) return;
    const handleReposition = () => updatePosition();
    window.addEventListener("scroll", handleReposition, true);
    window.addEventListener("resize", handleReposition);
    return () => {
      window.removeEventListener("scroll", handleReposition, true);
      window.removeEventListener("resize", handleReposition);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    optionRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  const openMenu = () => {
    setActiveIndex(selectedIndex);
    updatePosition();
    setOpen(true);
  };

  const choose = (index: number) => {
    const option = options[index];
    if (option) onChange(option.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (
        event.key === "ArrowDown" ||
        event.key === "ArrowUp" ||
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault();
        openMenu();
      }
      return;
    }

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((index) => (index + 1) % options.length);
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex(
          (index) => (index - 1 + options.length) % options.length,
        );
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(options.length - 1);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        choose(activeIndex);
        break;
      case "Escape":
        event.preventDefault();
        setOpen(false);
        break;
      case "Tab":
        setOpen(false);
        break;
      default:
        if (event.key.length === 1) {
          const char = event.key.toLowerCase();
          const start = activeIndex + 1;
          const match = [...options.slice(start), ...options.slice(0, start)].find(
            (option) => option.label.toLowerCase().startsWith(char),
          );
          if (match) {
            const matchIndex = options.indexOf(match);
            if (matchIndex >= 0) setActiveIndex(matchIndex);
          }
        }
    }
  };

  const menuStyle: CSSProperties | undefined = position
    ? {
        position: "fixed",
        left: position.left,
        width: position.width,
        maxHeight: position.maxHeight,
        ...(position.top !== undefined ? { top: position.top } : {}),
        ...(position.bottom !== undefined ? { bottom: position.bottom } : {}),
      }
    : undefined;

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        id={triggerId}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-labelledby={labeledBy ? `${labeledBy} ${triggerId}` : undefined}
        aria-activedescendant={
          open ? `${listboxId}-option-${activeIndex}` : undefined
        }
        className="flex h-10 w-full min-w-52 items-center justify-between gap-3 rounded-2xl border border-green-700/25 bg-white px-3.5 py-0 text-left text-sm font-medium text-green-950 shadow-sm transition-all duration-300 hover:border-green-600/50 hover:bg-green-50 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none motion-reduce:transition-none dark:border-green-400/25 dark:bg-neutral-800 dark:text-green-50 dark:hover:border-green-400/50 dark:hover:bg-neutral-700"
      >
        <span className="min-w-0 truncate">{selected?.label}</span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-green-700 transition-transform duration-300 motion-reduce:transition-none dark:text-green-300 ${
            open ? "rotate-180" : ""
          }`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open &&
        position &&
        typeof document !== "undefined" &&
        createPortal(
          <ul
            ref={listboxRef}
            id={listboxId}
            role="listbox"
            aria-labelledby={labeledBy || undefined}
            data-select-menu-listbox="true"
            style={menuStyle}
            className="z-[130] overflow-y-auto rounded-2xl border border-green-700/25 bg-white p-1.5 shadow-2xl ring-1 ring-green-900/10 dark:border-green-400/25 dark:bg-neutral-800 dark:ring-white/10"
          >
            {options.map((option, index) => {
              const isSelected = option.value === value;
              const isActive = index === activeIndex;
              return (
                <li
                  key={option.value}
                  id={`${listboxId}-option-${index}`}
                  ref={(element) => {
                    optionRefs.current[index] = element;
                  }}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(index)}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm transition-colors duration-150 ${
                    isSelected
                      ? "bg-green-700 font-semibold text-white dark:bg-green-700 dark:text-white"
                      : isActive
                        ? "bg-green-200 font-medium text-green-950 dark:bg-green-900 dark:text-green-50"
                        : "bg-green-50 text-green-900 hover:bg-green-100 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
                  }`}
                >
                  <span className="min-w-0 truncate">{option.label}</span>
                  {isSelected && (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  )}
                </li>
              );
            })}
          </ul>,
          document.body,
        )}
    </div>
  );
}
