// Guards the ride-v4 rules while phase 1 rebuilds the rendering: a fixed seed and a scripted bot
// must reach exactly the state recorded at commit 76c9a0c (before phase 1). Phase 3 replaces
// the rules on purpose and records a new reference with the ride-v5 replay tests.
import assert from "node:assert/strict";
import test from "node:test";

import { FIXED_STEP, Run } from "../simulation.mjs";
import { planJump } from "./course-driver.mjs";

// Run seed of the phase-0 captures (Math.random seed 7 at 76c9a0c).
const CAPTURE_SEED = 3892833116;
const TICKS = 60 * 45;

function rideScripted(seed, ticks) {
  const run = new Run(seed);
  let checksum = 0;
  for (let tick = 0; tick < ticks && !run.dead; tick++) {
    if (planJump(run, true)?.jump) run.jump();
    run.steer(-run.x > 0.13 ? 1 : -run.x < -0.13 ? -1 : 0);
    run.tick(FIXED_STEP);
    if (tick % 30 === 0)
      checksum = (checksum * 31 + Math.round((run.score + run.y * 97 + run.x * 13) * 1000)) % 2147483647;
  }
  return {
    ticks: Math.round(run.time / FIXED_STEP),
    dead: run.dead,
    score: run.score,
    distance: Number(run.distance.toFixed(6)),
    stats: { ...run.stats },
    checksum,
  };
}

const REFERENCE_76C9A0C = Object.freeze({
  ticks: 2700,
  dead: false,
  score: 20598,
  distance: 1368.145833,
  stats: { lands: 23, perfect: 0, rails: 9, risky: 13, transfers: 1, banks: 8 },
  checksum: 655255206,
});

test("same seed and inputs give the state of commit 76c9a0c", () => {
  assert.deepEqual(rideScripted(CAPTURE_SEED, TICKS), REFERENCE_76C9A0C);
});

