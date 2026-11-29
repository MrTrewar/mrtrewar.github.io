import test from "node:test";
import assert from "node:assert/strict";

import { chooseGrid } from "../render/pixel-grid.mjs";
import {
  ANCHOR,
  SCREEN,
  VERTICAL,
  displayOffset,
  followHeight,
  forwardView,
  riderAnchor,
  sideCameraCenter,
} from "../side-camera.mjs";
import { PHYSICS, TEMPO } from "../sim/constants.mjs";
import { COURSE } from "../sim/generator.mjs";
import { pushGap } from "../sim/obstacles.mjs";
import { frameWalls } from "../sim/frame.mjs";
import { airtime } from "../sim/physics.mjs";

// Phase 1 replaced the speed-dependent zoom with a fixed zoom per device (spec section 5).
// Phase 3 part 2: the rider moves from 30 to 22 percent (15 since gate C) with the tempo (look-ahead instead of
// zoom). Since the second showing of gate C (2026-11-22) he moves away from that resting point with
// his own speed (run.offset, sim/frame.mjs, tests in sim-frame.test.mjs); here: how it is drawn.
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

// Gate C (2026-11-22): 22 → 15 percent, so free jumps at Fire keep 0.8 s preview at the new tempo.
test("at top tempo the rider sits at 15 percent of the screen width", () => {
  assert.equal(riderAnchor(TOP_TEMPO), ANCHOR.fast);
  assert.equal(riderAnchor(ANCHOR.fastTempo), 0.15);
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

// Gate C (2026-11-22): a pushed jump at Fire (×1.45) flies about 32 units and no longer fits the
// fixed zoom of 34–46 units; what must be in view at the take-off is the near edge of the push
// target (the longest gap of the course) plus a unit of its surface.
test("at top tempo the near edge of the longest push gap is in view at the take-off on every landscape device", () => {
  const gap = pushGap(TEMPO.stageMax, -COURSE.heightStep / 2) + 1;
  assert.ok(gap > 20, String(gap));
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
      ahead >= gap,
      `${cssWidth}×${cssHeight}@${devicePixelRatio}: ${ahead} < ${gap}`,
    );
  }
});

test("the rider is drawn at his resting point plus his offset", () => {
  for (const width of VIEW_WIDTHS)
    for (const offset of [-3, 0, 4.5]) {
      const share = screenShare(sideCameraCenter(width, 0.3, offset), width);
      assert.ok(Math.abs(share - (0.3 + offset / width)) < 1e-12, `${width} ${offset}`);
    }
});

test("on every landscape view the walls of the frame lie within 10 to 65 percent", () => {
  for (const width of [34, 36, 39.5, 40, 45, 46])
    for (let tempo = 10; tempo <= 25; tempo += 0.5) {
      const anchor = riderAnchor(tempo);
      const { behind, ahead } = frameWalls(anchor);
      assert.ok(anchor - behind / width >= 0.1 - 1e-12, `${width} ${tempo}`);
      assert.ok(anchor + ahead / width <= 0.65 + 1e-12, `${width} ${tempo}`);
      // Landscape views draw the offset as it is.
      assert.equal(displayOffset(ahead, width, anchor), ahead);
      assert.equal(displayOffset(-behind, width, anchor), -behind);
    }
});

test("on the narrow portrait view the drawn offset keeps the rider inside the screen", () => {
  const width = 24.375;
  const anchor = riderAnchor(13);
  const { behind, ahead } = frameWalls(anchor);
  const front = screenShare(sideCameraCenter(width, anchor, displayOffset(ahead, width, anchor)), width);
  const back = screenShare(sideCameraCenter(width, anchor, displayOffset(-behind, width, anchor)), width);
  assert.ok(Math.abs(front - SCREEN.max) < 1e-12, String(front));
  assert.ok(Math.abs(back - SCREEN.min) < 1e-12, String(back));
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
