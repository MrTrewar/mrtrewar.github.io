import assert from "node:assert/strict";
import test from "node:test";

import { JUNGLE } from "../render/palettes.mjs";
import { SKY_SHARES, expandPalette, mixColors, skyBands } from "../render/sky-bands.mjs";

test("the jungle sky has eight to ten bands from its five key colours", () => {
  const colors = expandPalette(JUNGLE.sky);
  assert.ok(colors.length >= 8 && colors.length <= 10, String(colors.length));
  assert.equal(colors[0], JUNGLE.sky[0]);
  assert.equal(colors.at(-1), JUNGLE.sky.at(-1));
  assert.equal(SKY_SHARES.length, colors.length - 1);
});

test("mixed bands sit halfway between their neighbours", () => {
  assert.equal(mixColors("#000000", "#ffffff", 0.5), "#808080");
  assert.equal(mixColors("#0f3b3a", "#1f5c56", 0), "#0f3b3a");
});

test("bands cover the full height without gaps and the horizon starts at 40 percent", () => {
  const height = 300;
  const bands = skyBands(expandPalette(JUNGLE.sky), height);
  bands.forEach((band, index) => {
    assert.ok(band.end > band.start);
    if (index) assert.equal(band.start, bands[index - 1].end);
  });
  assert.equal(bands[0].start, 0);
  assert.equal(bands.at(-1).end, height);
  assert.equal(bands.at(-1).start, 0.4 * height);
});
