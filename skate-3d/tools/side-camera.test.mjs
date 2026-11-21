import test from "node:test";
import assert from "node:assert/strict";

import { PHYSICS, steeringScale } from "../simulation.mjs";
import {
  FOLLOW_BAND,
  RIDER_ANCHOR,
  sideCameraCenter,
} from "../side-camera.mjs";

// Phase 1 replaced the speed-dependent zoom with a fixed zoom per device (spec section 5).
const VIEW_WIDTHS = [24.375, 32, 39.5, 40, 45, 52.75];
const SPEEDS = [PHYSICS.baseSpeed, 14, 20, 25, 30, PHYSICS.maxSpeed];
const screenShare = (x, center, width) => 0.5 + (x + center) / width;

test("a centred rider sits at 30 percent of the screen width", () => {
  for (const width of VIEW_WIDTHS)
    assert.ok(
      Math.abs(
        screenShare(0, sideCameraCenter(width, 0), width) - RIDER_ANCHOR,
      ) < 1e-9,
    );
});

test("the camera ignores input while the rider stays inside the follow band", () => {
  for (const width of VIEW_WIDTHS) {
    for (const x of [-3, -1, 0, 2, 5])
      assert.equal(
        sideCameraCenter(width, x),
        sideCameraCenter(width, 0),
        `${width} ${x}`,
      );
  }
});

test("the whole steering range stays on screen at every speed and zoom", () => {
  for (const width of VIEW_WIDTHS) {
    for (const speed of SPEEDS) {
      const scale = steeringScale(speed);
      for (
        let x = PHYSICS.minOffset * scale;
        x <= PHYSICS.maxOffset * scale;
        x += 0.05
      ) {
        const share = screenShare(x, sideCameraCenter(width, x), width);
        assert.ok(
          share >= FOLLOW_BAND[0] - 1e-9 && share <= FOLLOW_BAND[1] + 1e-9,
          `${width} ${speed} ${x} → ${share}`,
        );
      }
    }
  }
});

test("moving the rider to the right never moves it left on screen", () => {
  for (const width of VIEW_WIDTHS) {
    let previous = -Infinity;
    for (let x = -20; x <= 32; x += 0.25) {
      const share = screenShare(x, sideCameraCenter(width, x), width);
      assert.ok(share >= previous - 1e-9);
      previous = share;
    }
  }
});

test.todo(
  "at top speed a neutral full jump fits into the forward view (back with ride-v5 tempo in phase 3)",
);
