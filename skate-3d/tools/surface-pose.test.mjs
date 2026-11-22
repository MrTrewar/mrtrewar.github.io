import assert from "node:assert/strict";
import test from "node:test";

import { surfacePose } from "../render/surface-pose.mjs";
import { BLOCKS } from "../sim/constants.mjs";
import { moverDrawn } from "../sim/surfaces.mjs";

// Phase 5: how the new blocks move on screen in every world (render/surface-pose.mjs).
test("a plain surface stays where the simulation has it", () => {
  const deck = { at: 40, length: 8, y: 1 };
  assert.deepEqual(surfacePose(deck, 30, 5), { at: 40, drop: 0, visible: true });
});

test("a moving roof is drawn at its drifting place", () => {
  const roof = { at: 40, length: 12, y: 1, drift: BLOCKS.moverShare };
  assert.equal(surfacePose(roof, 30, 0).at, moverDrawn(roof, 30).at);
  assert.ok(surfacePose(roof, 36, 0).at > surfacePose(roof, 30, 0).at);
});

test("a touched crumbling plate shakes by one game pixel, then falls out of sight", () => {
  const plate = { at: 40, length: 6, y: 1, crumble: true, touched: 10 };
  const shakes = [10.01, 10.05, 10.09, 10.13].map((time) => surfacePose(plate, 40, time).drop);
  assert.ok(shakes.every((drop) => Math.abs(drop) === 1 / 16), String(shakes));
  assert.ok(new Set(shakes).size === 2);
  const falling = surfacePose(plate, 40, 10 + BLOCKS.crumbleSeconds + 0.3);
  assert.ok(falling.drop < -0.5 && falling.visible);
  assert.equal(surfacePose(plate, 40, 10 + BLOCKS.crumbleSeconds + 3).visible, false);
});

test("an untouched crumbling plate stands still", () => {
  const plate = { at: 40, length: 6, y: 1, crumble: true };
  assert.deepEqual(surfacePose(plate, 38, 9), { at: 40, drop: 0, visible: true });
});
