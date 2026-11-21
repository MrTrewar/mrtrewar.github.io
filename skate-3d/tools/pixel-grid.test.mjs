import test from "node:test";
import assert from "node:assert/strict";

import {
  PIXELS_PER_UNIT,
  chooseGrid,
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

test("landscape screens with enough pixels show 34 to 46 world units", () => {
  for (const screen of SCREENS.filter(
    (entry) => entry.css[0] > entry.css[1] && entry.css[0] * entry.dpr >= 1088,
  )) {
    const { unitsWide } = gridFor(screen);
    assert.ok(
      unitsWide >= 34 && unitsWide <= 46,
      `${JSON.stringify(screen)} → ${unitsWide}`,
    );
  }
});

test("there is always room for a jump above and a gap below the rider", () => {
  for (const screen of SCREENS)
    assert.ok(gridFor(screen).unitsHigh >= 16, JSON.stringify(screen));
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
