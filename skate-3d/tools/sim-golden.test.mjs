// Guards the ride-v5 rules: a fixed seed and a fixed input log (tools/fixtures/ride-v5-golden.json,
// 90 s of jumps, pushes, brakes, flips, grabs and spins with perfect, clean, sketchy and bail
// landings, grinds and the first stage goal) must reach exactly the state recorded when the rules
// were last set. Until phase 3 this test pinned the ride-v4 state of commit 76c9a0c; phase 3
// changed the rules on purpose, so the reference is a replay of the input log. Re-recorded after
// gate C (2026-11-22): faster tempo, stronger push/brake, trick boost, push gaps and stones; the
// bot now pushes and brakes where the markings ask, and its run has no SPECIAL any more.
// Change the reference only together with a deliberate rule change (node tools/replay-bot.mjs --golden).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { isValidLog, playReplay, stateDigest } from "../sim/replay.mjs";
import { GOLDEN } from "./replay-bot.mjs";

const fixture = JSON.parse(readFileSync(GOLDEN.file, "utf8"));

const REFERENCE_RIDE_V5 = Object.freeze({
  ticks: 5400,
  dead: false,
  score: 25193,
  points: 24075,
  distance: 1118905413,
  y: 4557025,
  speed: 17304000,
  flow: 51800000,
  boost: 0,
  links: 1,
  pending: 279,
  stance: 0,
  stats: {
    lands: 38,
    perfect: 12,
    clean: 19,
    sketchy: 4,
    bails: 3,
    rails: 2,
    specials: 0,
    banks: 13,
    airTime: 53633333,
    grindTime: 4533333,
    longestGrind: 3300000,
  },
});

test("the fixture is a valid input log for the capture seed", () => {
  assert.equal(fixture.seed, GOLDEN.seed);
  assert.equal(fixture.ticks, GOLDEN.ticks);
  assert.ok(isValidLog(fixture.log));
  assert.ok(fixture.log.length > 150);
});

test("same seed and input log give the recorded ride-v5 state", () => {
  const run = playReplay(fixture.seed, fixture.log, fixture.ticks);
  assert.deepEqual(stateDigest(run), REFERENCE_RIDE_V5);
});
