// Perhitungan posisi dropdown SelectMenu (murni, mudah dites tanpa DOM).
// Menu dirender lewat portal ke body dengan position: fixed; posisi dihitung
// relatif viewport dan flip ke atas bila ruang di bawah tidak cukup.

/** Jarak trigger ↔ menu (px). */
export const SELECT_MENU_GAP = 6;
/** Batas aman dari tepi viewport (px). */
export const SELECT_MENU_VIEWPORT_MARGIN = 8;
/** Lebar minimum menu (setara min-w-56 = 14rem). */
export const SELECT_MENU_MIN_WIDTH = 224;
/** Tinggi maksimum menu (setara max-h-72 = 18rem). */
export const SELECT_MENU_MAX_HEIGHT = 288;
/** Tinggi minimum agar menu tetap bisa digulir saat layar sangat pendek. */
export const SELECT_MENU_MIN_HEIGHT = 72;

export interface SelectMenuTriggerRect {
  left: number;
  top: number;
  bottom: number;
  width: number;
}

export interface SelectMenuPosition {
  left: number;
  width: number;
  maxHeight: number;
  top?: number;
  bottom?: number;
  prefersAbove: boolean;
}

export function computeSelectMenuPosition(
  rect: SelectMenuTriggerRect,
  viewportWidth: number,
  viewportHeight: number,
): SelectMenuPosition {
  const width = Math.min(
    Math.max(rect.width, SELECT_MENU_MIN_WIDTH),
    Math.max(0, viewportWidth - SELECT_MENU_VIEWPORT_MARGIN * 2),
  );

  let left = rect.left;
  if (left + width > viewportWidth - SELECT_MENU_VIEWPORT_MARGIN) {
    left = viewportWidth - SELECT_MENU_VIEWPORT_MARGIN - width;
  }
  left = Math.max(SELECT_MENU_VIEWPORT_MARGIN, left);

  const spaceBelow =
    viewportHeight - rect.bottom - SELECT_MENU_GAP - SELECT_MENU_VIEWPORT_MARGIN;
  const spaceAbove =
    rect.top - SELECT_MENU_GAP - SELECT_MENU_VIEWPORT_MARGIN;
  const prefersAbove =
    spaceBelow < Math.min(SELECT_MENU_MAX_HEIGHT, 180) &&
    spaceAbove > spaceBelow;
  const available = prefersAbove ? spaceAbove : spaceBelow;

  return {
    left,
    width,
    maxHeight: Math.max(
      SELECT_MENU_MIN_HEIGHT,
      Math.min(SELECT_MENU_MAX_HEIGHT, available),
    ),
    ...(prefersAbove
      ? { bottom: viewportHeight - rect.top + SELECT_MENU_GAP }
      : { top: rect.bottom + SELECT_MENU_GAP }),
    prefersAbove,
  };
}
