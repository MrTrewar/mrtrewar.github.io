// Phase 5 part 2: the neon signs are written with the pixel font, so every sign text must have a
// glyph for each of its letters, and the font must keep letters apart.
import assert from "node:assert/strict";
import test from "node:test";

import { WORLD_TEXTS } from "../i18n/worlds.de.mjs";
import { GLYPH, drawText, hasGlyph, textSize } from "../render/pixel-font.mjs";

test("every letter of every world text has a glyph", () => {
  for (const text of [...WORLD_TEXTS.neonSigns, ...WORLD_TEXTS.neonTowers])
    for (const character of text) assert.ok(hasGlyph(character), `${text}: ${character}`);
});

test("signs stay at most eight letters wide", () => {
  for (const text of [...WORLD_TEXTS.neonSigns, ...WORLD_TEXTS.neonTowers])
    assert.ok([...text].length <= 8, text);
});

test("letters keep a free column between them and stay inside the measured box", () => {
  const { width, height } = textSize("HOTEL");
  const lit = new Set();
  drawText("HOTEL", (x, y) => {
    assert.ok(x >= 0 && x < width && y >= 0 && y < height);
    lit.add(x);
  });
  for (let gap = GLYPH.width; gap < width; gap += GLYPH.width + GLYPH.gap)
    assert.ok(!lit.has(gap), `Spalte ${gap}`);
});

test("a vertical text stacks the letters", () => {
  const box = textSize("BAR", true);
  assert.deepEqual(box, { width: 5, height: 3 * 7 + 2 });
});
