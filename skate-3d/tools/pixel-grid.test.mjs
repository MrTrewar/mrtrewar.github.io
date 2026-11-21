import test from "node:test";
import assert from "node:assert/strict";

import {
  MAX_UNITS_WIDE,
  MIN_UNITS_HIGH,
  PIXELS_PER_UNIT,
  chooseGrid,
  scrollRemainder,
  legacyStartWidth,
  snapToGrid,
} from "../render/pixel-grid.mjs";

const SCREENS = [
  { css: [1440, 900], dpr: 1 },
  { css: [1440, 900], dpr: 2 },
  { css: [1280, 640], dpr: 1 },
  { css: [1024, 720], dpr: 1 },
  { css: [844, 390], dpr: 1 },
  { css: [844, 390], dpr: 3 },
  { css: [390, 844], dpr: 1 },
  { css: [390, 844], dpr: 3 },
  { css: [1920, 1080], dpr: 1 },
  { css: [2560, 1440], dpr: 2 },
  { css: [768, 1024], dpr: 2 },
  { css: [340, 640], dpr: 2 },
];

const gridFor = ({ css: [width, height], dpr }) =>
  chooseGrid({ cssWidth: width, cssHeight: height, devicePixelRatio: dpr });

test("every screen gets a whole number of device pixels per game pixel", () => {
  for (const screen of SCREENS) {
    const grid = gridFor(screen);
    assert.ok(
      Number.isInteger(grid.scale) && grid.scale >= 1,
      JSON.stringify({ screen, grid }),
    );
    assert.ok(
      grid.gameWidth * grid.scale <= screen.css[0] * screen.dpr,
      JSON.stringify(grid),
    );
  }
});

test("the game resolution is even so world grid lines fall on pixel edges", () => {
  for (const screen of SCREENS) {
    const grid = gridFor(screen);
    assert.equal(grid.gameWidth % 2, 0);
    assert.equal(grid.gameHeight % 2, 0);
  }
});

test("the canvas covers the screen up to less than two game pixels", () => {
  for (const screen of SCREENS) {
    const grid = gridFor(screen);
    assert.ok(
      screen.css[0] * screen.dpr - grid.gameWidth * grid.scale < 2 * grid.scale,
      JSON.stringify(grid),
    );
    assert.ok(
      screen.css[1] * screen.dpr - grid.gameHeight * grid.scale <
        2 * grid.scale,
      JSON.stringify(grid),
    );
  }
});

test("no screen shows more than 44 world units, whatever its pixel ratio", () => {
  for (const screen of SCREENS) {
    const { unitsWide } = gridFor(screen);
    assert.ok(unitsWide <= MAX_UNITS_WIDE, `${JSON.stringify(screen)} → ${unitsWide}`);
  }
});

test("the rider is at least as large as with the pre-relaunch start zoom", () => {
  for (const screen of SCREENS) {
    const { unitsWide } = gridFor(screen);
    const limit = legacyStartWidth(screen.css[0] / screen.css[1]);
    assert.ok(unitsWide <= limit + 1e-9, `${JSON.stringify(screen)} → ${unitsWide} > ${limit}`);
  }
});

test("the widest view within the limits wins, so the course ahead stays visible", () => {
  const grid = gridFor({ css: [844, 390], dpr: 3 });
  assert.equal(grid.scale, 5);
  assert.equal(gridFor({ css: [1440, 900], dpr: 1 }).unitsWide, 30);
});

test("there is always room for a jump from a rail above the rider", () => {
  for (const screen of SCREENS)
    assert.ok(gridFor(screen).unitsHigh >= MIN_UNITS_HIGH, JSON.stringify(screen));
});

test("one world unit is always sixteen game pixels", () => {
  for (const screen of SCREENS) {
    const grid = gridFor(screen);
    assert.equal(grid.unitsWide, grid.gameWidth / PIXELS_PER_UNIT);
  }
});

test("snapping moves a value to the nearest game pixel", () => {
  assert.equal(snapToGrid(1.03), 1);
  assert.equal(snapToGrid(1.04), 1.0625);
  assert.equal(snapToGrid(-0.5), -0.5);
});

test("the scroll remainder is what the snapped scroll leaves out, within half a game pixel", () => {
  assert.equal(scrollRemainder(0), 0);
  assert.equal(scrollRemainder(1 / 16), 0);
  assert.ok(Math.abs(scrollRemainder(0.03) - 0.48) < 1e-9);
  assert.ok(Math.abs(scrollRemainder(0.035) - (0.56 - 1)) < 1e-9);
  for (let distance = 0; distance < 3; distance += 0.0137)
    assert.ok(Math.abs(scrollRemainder(distance)) <= 0.5 + 1e-9);
});

test("snapped scroll plus remainder gives the exact scroll in game pixels", () => {
  for (const distance of [0.01, 1.234, 57.891]) {
    const exact = distance * PIXELS_PER_UNIT;
    const snapped = snapToGrid(distance) * PIXELS_PER_UNIT;
    assert.ok(Math.abs(snapped + scrollRemainder(distance) - exact) < 1e-9);
  }
});
