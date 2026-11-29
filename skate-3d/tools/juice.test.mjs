import test from "node:test";
import assert from "node:assert/strict";

import { HIT_STOP, hitStopFrames, hitStopSeconds } from "../app/hit-stop.mjs";
import { livePending } from "../ui/live-points.mjs";
import { emptyRun, holdBetween, jumpAndLand, TICK } from "./sim-helpers.mjs";

test("a perfect landing holds the frame for two to four frames, more for bigger landings", () => {
  assert.equal(hitStopFrames(100), 2);
  assert.equal(hitStopFrames(450), 3);
  assert.equal(hitStopFrames(5000), HIT_STOP.maxFrames);
  for (let points = 0; points < 6000; points += 50) {
    const frames = hitStopFrames(points);
    assert.ok(frames >= 2 && frames <= 4, `${points}: ${frames}`);
  }
});

test("reduced motion damps the hit-stop to one frame", () => {
  assert.equal(hitStopFrames(5000, true), 1);
  assert.ok(Math.abs(hitStopSeconds(5000, true) - 1 / 60) < 1e-12);
});

test("during a flip the display shows the points a clean landing would bank", () => {
  const run = emptyRun();
  let live = null;
  // Tap flip early (one turn), then note the live value once the turn is complete.
  const landing = jumpAndLand(run, (current, tick) => {
    holdBetween("flip", 3, 2)(current, tick);
    if (tick === 40) live = livePending(current);
  });
  assert.equal(landing.quality, "clean");
  assert.ok(live > 0, String(live));
  assert.equal(live, run.pending);
});

test("without a running trick the live value is the open combo", () => {
  const run = emptyRun();
  assert.equal(livePending(run), run.pending);
  run.tick(TICK);
  assert.equal(livePending(run), 0);
});
