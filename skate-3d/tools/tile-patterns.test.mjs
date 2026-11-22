import test from "node:test";
import assert from "node:assert/strict";

import {
  TILE_SIZE,
  TILE_PATTERNS,
  tilePattern,
} from "../render/tile-patterns.mjs";

test("every tile is 16 by 16 texels", () => {
  assert.equal(TILE_SIZE, 16);
  for (const name of Object.keys(TILE_PATTERNS))
    assert.equal(tilePattern(name).length, TILE_SIZE * TILE_SIZE, name);
});

test("every tile uses at most three tones", () => {
  for (const name of Object.keys(TILE_PATTERNS)) {
    const tones = new Set(tilePattern(name));
    assert.ok(tones.size <= 3, `${name}: ${[...tones]}`);
    for (const tone of tones)
      assert.ok([0, 1, 2].includes(tone), `${name}: ${tone}`);
  }
});

test("patterns are drawn, not noise: the same tile comes out every time", () => {
  for (const name of Object.keys(TILE_PATTERNS))
    assert.deepEqual(tilePattern(name), tilePattern(name));
});

test("textured tiles have a dominant body tone so surfaces read as one material", () => {
  for (const name of ["stone", "planks", "support", "metal", "plate", "grate", "sandstone", "brick"]) {
    const counts = [0, 0, 0];
    for (const tone of tilePattern(name)) counts[tone]++;
    assert.ok(Math.max(...counts) >= 128, `${name}: ${counts}`);
  }
});

test("the solid tile is a single tone for tinted edges and marks", () => {
  assert.equal(new Set(tilePattern("solid")).size, 1);
});
