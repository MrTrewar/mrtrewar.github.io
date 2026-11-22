import test from "node:test";
import assert from "node:assert/strict";

import { chooseGrid } from "../render/pixel-grid.mjs";
import {
  ANCHOR,
  VERTICAL,
  followHeight,
  forwardView,
  riderAnchor,
  sideCameraCenter,
} from "../side-camera.mjs";
import { PHYSICS, PUSH, TEMPO } from "../sim/constants.mjs";
import { airtime } from "../sim/physics.mjs";

// Phase 1 replaced the speed-dependent zoom with a fixed zoom per device (spec section 5).
// Phase 3 part 2: the rider moves from 30 to 22 percent with the tempo (look-ahead instead of
// zoom); the follow band of the free offset is gone with ride-v5 (the rider is always at 0).
const VIEW_WIDTHS = [24.375, 30, 36, 39.5, 45];
const screenShare = (center, width) => 0.5 + center / width;
const TOP_TEMPO = TEMPO.stageMax * TEMPO.flowFactors.at(-1);

test("at the start tempo the rider sits at 30 percent of the screen width", () => {
  for (const width of VIEW_WIDTHS) {
    const share = screenShare(
      sideCameraCenter(width, riderAnchor(TEMPO.rampFrom)),
      width,
    );
    assert.ok(Math.abs(share - 0.3) < 1e-9, `${width}: ${share}`);
  }
});

test("at top tempo the rider sits at 22 percent of the screen width", () => {
  assert.equal(riderAnchor(TOP_TEMPO), ANCHOR.fast);
  assert.equal(riderAnchor(ANCHOR.fastTempo), 0.22);
});

test("a faster tempo never moves the rider to the right", () => {
  let previous = Infinity;
  for (let tempo = 0; tempo <= 25; tempo += 0.25) {
    const anchor = riderAnchor(tempo);
    assert.ok(anchor <= previous + 1e-12, `${tempo}: ${anchor}`);
    assert.ok(anchor >= ANCHOR.fast && anchor <= ANCHOR.slow);
    previous = anchor;
  }
});

test("at top tempo a full jump with pushing fits into the forward view of every landscape device", () => {
  const jump = TOP_TEMPO * PUSH.max * airtime(0);
  assert.ok(jump > 20, String(jump));
  const screens = [
    [1440, 900, 1],
    [1440, 900, 2],
    [1280, 800, 2],
    [1920, 1080, 1],
    [844, 390, 2],
    [844, 390, 3],
    [667, 375, 2],
  ];
  for (const [cssWidth, cssHeight, devicePixelRatio] of screens) {
    const { unitsWide } = chooseGrid({ cssWidth, cssHeight, devicePixelRatio });
    const ahead = forwardView(unitsWide, TOP_TEMPO);
    assert.ok(
      ahead >= jump,
      `${cssWidth}×${cssHeight}@${devicePixelRatio}: ${ahead} < ${jump}`,
    );
  }
});

test("the camera stays at the resting height while nothing changes", () => {
  assert.equal(followHeight(2.5, 2.5, 1 / 60), 2.5);
});

test("after a landing the camera reaches the new height within 0.3 s, without overshoot", () => {
  let height = 1.1;
  const target = 3.2;
  let time = 0;
  while (height !== target && time < 1) {
    const next = followHeight(height, target, 1 / 60);
    assert.ok(next >= height && next <= target, `${height} → ${next}`);
    height = next;
    time += 1 / 60;
  }
  assert.equal(height, target);
  assert.ok(time <= 0.3, String(time));
});

test("the camera snaps onto the target once it is within the snap distance", () => {
  const close = 3 - VERTICAL.snap / 2;
  assert.equal(followHeight(close, 3, 1 / 60), 3);
  assert.equal(followHeight(5, 3, 0, true), 3);
});

test("jump height and gravity make a jump take 1.05 s on equal height", () => {
  // Guards the forward-view test above: it assumes the ride-v5 arc.
  assert.equal(PHYSICS.gravity, 32);
  assert.ok(Math.abs(airtime(0) - 1.05) < 1e-9);
});
