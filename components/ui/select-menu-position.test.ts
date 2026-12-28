import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  computeSelectMenuPosition,
  SELECT_MENU_GAP,
  SELECT_MENU_MAX_HEIGHT,
  SELECT_MENU_MIN_WIDTH,
  SELECT_MENU_VIEWPORT_MARGIN,
} from "./select-menu-position";

const rect = (left: number, top: number, bottom: number, width: number) => ({
  left,
  top,
  bottom,
  width,
});

describe("computeSelectMenuPosition", () => {
  test("default: di bawah trigger, kiri sejajar, lebar minimum", () => {
    const pos = computeSelectMenuPosition(rect(100, 60, 100, 180), 1024, 800);
    assert.equal(pos.prefersAbove, false);
    assert.equal(pos.top, 100 + SELECT_MENU_GAP);
    assert.equal(pos.bottom, undefined);
    assert.equal(pos.left, 100);
    assert.equal(pos.width, SELECT_MENU_MIN_WIDTH);
    assert.equal(pos.maxHeight, SELECT_MENU_MAX_HEIGHT);
  });

  test("flip ke atas bila ruang bawah tidak cukup", () => {
    const pos = computeSelectMenuPosition(rect(100, 330, 360, 224), 1024, 400);
    assert.equal(pos.prefersAbove, true);
    assert.equal(pos.bottom, 400 - 330 + SELECT_MENU_GAP);
    assert.equal(pos.top, undefined);
    assert.ok(pos.maxHeight > 0);
  });

  test("tidak flip bila ruang atas lebih kecil dari ruang bawah", () => {
    const pos = computeSelectMenuPosition(rect(100, 100, 140, 224), 1024, 300);
    assert.equal(pos.prefersAbove, false);
    assert.equal(pos.top, 140 + SELECT_MENU_GAP);
  });

  test("dijepit di tepi kanan viewport", () => {
    const pos = computeSelectMenuPosition(rect(250, 60, 100, 200), 320, 800);
    assert.equal(pos.width, 224);
    assert.equal(pos.left, 320 - SELECT_MENU_VIEWPORT_MARGIN - 224);
  });

  test("dijepit di tepi kiri viewport", () => {
    const pos = computeSelectMenuPosition(rect(-40, 60, 100, 200), 320, 800);
    assert.equal(pos.left, SELECT_MENU_VIEWPORT_MARGIN);
  });

  test("lebar dijepit pada viewport sangat sempit", () => {
    const pos = computeSelectMenuPosition(rect(0, 60, 100, 400), 200, 800);
    assert.equal(pos.width, 200 - SELECT_MENU_VIEWPORT_MARGIN * 2);
    assert.equal(pos.left, SELECT_MENU_VIEWPORT_MARGIN);
  });

  test("maxHeight mengikuti ruang tersedia", () => {
    const pos = computeSelectMenuPosition(rect(100, 100, 140, 224), 1024, 300);
    assert.equal(pos.maxHeight, 300 - 140 - SELECT_MENU_GAP - SELECT_MENU_VIEWPORT_MARGIN);
  });
});
