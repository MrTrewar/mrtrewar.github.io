import test from "node:test";
import assert from "node:assert/strict";

import { BlobShadow } from "../render/blob-shadow.mjs";
import { shadowWidth, surfaceBelow } from "../render/shadow-math.mjs";

// Surfaces as ride-v5 stores them: world position `at`, span = length around it. The helper keeps
// the ride-v4 notation z = distance - at with the rider at distance 0, so the cases stay readable.
const deck = (id, z, length, y) => ({
  id,
  at: -z,
  length,
  y,
  type: "platform",
  width: 2.6,
});

test("the shadow sits on the surface under the rider", () => {
  const run = { distance: 0, y: 3, entities: [deck(1, 0, 6, 0), deck(2, -10, 6, 0)] };
  assert.equal(surfaceBelow(run).id, 1);
});

test("over a gap there is no shadow", () => {
  const run = { distance: 0, y: 2, entities: [deck(1, 8, 6, 0), deck(2, -8, 6, 0)] };
  assert.equal(surfaceBelow(run), null);
});

test("an upper rail above the rider casts nothing; the deck below gets the shadow", () => {
  const run = {
    distance: 0,
    y: 1,
    entities: [deck(1, 0, 6, 0), { ...deck(2, 0, 6, 3.4), type: "rail" }],
  };
  assert.equal(surfaceBelow(run).id, 1);
});

test("of two surfaces below, the higher one receives the shadow", () => {
  const run = {
    distance: 0,
    y: 5,
    entities: [deck(1, 0, 6, 0), { ...deck(2, 0, 6, 3.4), type: "rail" }],
  };
  assert.equal(surfaceBelow(run).id, 2);
});

test("the shadow shrinks with height but never vanishes in the air", () => {
  assert.ok(shadowWidth(0) > shadowWidth(2));
  assert.ok(shadowWidth(2) > shadowWidth(5));
  assert.ok(shadowWidth(40) > 0);
});

// ride-v4 moved the lookup by the screen offset run.x; ride-v5 uses the world position only.
test("the lookup follows the world position of the rider", () => {
  const run = { distance: 9, y: 2, entities: [deck(1, 0, 6, 0), deck(2, -9, 6, 0)] };
  assert.equal(surfaceBelow(run).id, 2);
});

test("the shadow becomes a two-pixel strip on the top edge of the surface, in game pixels", () => {
  const shadow = new BlobShadow();
  shadow.update({ distance: 0, y: 1, entities: [deck(1, 0, 6, 1)] }, true);
  // Side camera stand-in: screen x grows towards -z, 16 game pixels per unit.
  const toGamePixel = (z, y) => [Math.round(-z * 16), Math.round(y * 16)];
  assert.deepEqual(shadow.rect(toGamePixel), [-12, 14, 12, 16]);
});

test("a hidden rider casts no shadow", () => {
  const shadow = new BlobShadow();
  shadow.update({ distance: 0, y: 0, entities: [deck(1, 0, 6, 0)] }, false);
  assert.equal(shadow.rect(() => [0, 0]), null);
});
