// Overlay edges (fix 2026-11-27, "die schwarzen Kugeln unten bewegen sich mit"): they run past
// faster than the decks while the camera travels, stay put when only the rider moves with A/D, and
// leave the picture faster than the decks when the camera rises (jump at 844×390, angel rise).
import test from "node:test";
import assert from "node:assert/strict";

import { TRANSITION } from "../angel/transition.mjs";
import {
  MAX_CLIMB,
  PARALLAX,
  edgePlacement,
} from "../render/worlds/edge-parallax.mjs";

const PERIOD = 60;
const PIXEL = 1 / 16;
const LIFT = 0.9;
// 844×390: 12.125 units high, the camera rests at 2.5 for a ride on the ground.
const camera = (overrides = {}) => ({
  z: -6.5,
  y: 2.5,
  width: 39.5,
  height: 12.125,
  restY: 2.5,
  ...overrides,
});
// Screen x grows towards -z: how far the edge pattern sits left of the camera centre.
const edgeShift = (distance, view) =>
  edgePlacement(distance, view, { period: PERIOD }).z - view.z;
// Screen height of the bottom edge's base line above the camera centre.
const near = (actual, expected) =>
  assert.ok(Math.abs(actual - expected) <= PIXEL / 2, `${actual} vs ${expected}`);
const edgeHeight = (view) =>
  edgePlacement(0, view, { period: PERIOD, bottomLift: LIFT }).bottomY - view.y;

test("bottom and top edge sit at the screen border while the camera rests", () => {
  const view = camera();
  const place = edgePlacement(100, view, { period: PERIOD, bottomLift: LIFT });
  near(place.bottomY, view.y - view.height / 2 + LIFT);
  near(place.topY, view.y + view.height / 2 - 1);
});

test("a travelling camera moves the edges across the screen, faster than the decks", () => {
  const view = camera();
  const travel = 4;
  // A deck at a fixed course position moves `travel` units left; the edge PARALLAX × travel.
  const moved = edgeShift(100 + travel, view) - edgeShift(100, view);
  assert.ok(
    Math.abs(moved - travel * PARALLAX) <= PIXEL,
    `edge moved ${moved}`,
  );
  assert.ok(moved > travel, "edge runs past faster than the play layer");
});

test("the rider's own movement (A/D) does not drag the edges along", () => {
  // Pushing: the rider gains `own` units on the course and the camera follows him by the same
  // amount on the z axis (run.offset → view.drift); the camera's course place stays the same.
  const before = camera();
  for (const own of [0.5, 2, -1.5]) {
    const after = camera({ z: before.z + own });
    assert.equal(
      edgeShift(100 + own, after),
      edgeShift(100, before),
      `own ${own}`,
    );
  }
});

test("a rising camera lets the bottom edge sink faster than the decks", () => {
  const rise = 3.7;
  const sunk = edgeHeight(camera()) - edgeHeight(camera({ y: 2.5 + rise }));
  // Decks sink by `rise` on screen; the edge must not stand still (the old bug) but sink more.
  assert.ok(sunk > rise, `edge sank ${sunk}`);
  assert.ok(Math.abs(sunk - rise * PARALLAX) <= PIXEL);
});

test("during the angel rise the bottom edge leaves the picture", () => {
  // scene.mjs lifts the camera by 0.85 × riseHeight; at the end of the rise that is 0.85 × 9.
  const view = camera({ y: 2.5 + TRANSITION.riseUnits * 0.85 });
  const tallest = 2; // ridge plus grass tufts above the base line, jungle grass 0.8–2.2 + lift
  assert.ok(edgeHeight(view) + tallest < -view.height / 2);
});

test("below the resting height the edge climbs at most MAX_CLIMB", () => {
  const view = camera({ y: 2.5 - 10 });
  const climb = edgeHeight(view) - edgeHeight(camera());
  assert.ok(climb <= MAX_CLIMB + PIXEL, `climb ${climb}`);
  assert.ok(climb > 0);
});

test("without a resting height the bottom edge stays at the border", () => {
  const view = camera({ restY: undefined, y: 7 });
  near(edgeHeight(view), -view.height / 2 + LIFT);
});
