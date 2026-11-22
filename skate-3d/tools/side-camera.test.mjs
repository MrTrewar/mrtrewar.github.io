import test from "node:test";
import assert from "node:assert/strict";

import {
  FOLLOW_BAND,
  RIDER_ANCHOR,
  sideCameraCenter,
} from "../side-camera.mjs";

// Phase 1 replaced the speed-dependent zoom with a fixed zoom per device (spec section 5).
// Phase 3 (ride-v5) removed the free left/right offset, so the test "the whole steering range
// stays on screen" has nothing left to check and is gone; the rider is always at offset 0.
const VIEW_WIDTHS = [24.375, 32, 39.5, 40, 45, 52.75];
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
  "at top tempo (16 m/s × 1.25 × 1.15 ≈ 23 m/s, 1.05 s airtime ≈ 24 m) a full jump fits into the forward view: needs the phase-3 camera (zoom/look-ahead, second agent)",
);
