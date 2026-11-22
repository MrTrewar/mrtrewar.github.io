// Guards the ride-v5 rules: a fixed seed and a fixed input log (tools/fixtures/ride-v5-golden.json,
// 90 s of jumps, pushes, flips, grabs and spins with perfect, clean, sketchy and bail landings,
// grinds, one SPECIAL and the first stage goal) must reach exactly the state recorded when the
// rules were set in phase 3. Until phase 3 this test pinned the ride-v4 state of commit 76c9a0c;
// phase 3 changed the rules on purpose, so the reference is now a replay of the input log.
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
  score: 42396,
  points: 41389,
  distance: 1007486153,
  y: 755091,
  speed: 10918000,
  flow: 29875000,
  links: 2,
  pending: 1594,
  stance: 0,
  stats: {
    lands: 33,
    perfect: 7,
    clean: 18,
    sketchy: 4,
    bails: 4,
    rails: 15,
    specials: 1,
    banks: 8,
    airTime: 45950000,
    grindTime: 25966667,
    longestGrind: 2766667,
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
