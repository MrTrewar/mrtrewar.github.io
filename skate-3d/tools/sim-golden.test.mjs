// Guards the ride-v5 rules: a fixed seed and a fixed input log (tools/fixtures/ride-v5-golden.json,
// 90 s of jumps, pushes, brakes, flips, grabs and spins with perfect, clean, sketchy and bail
// landings, grinds and the first stage goal) must reach exactly the state recorded when the rules
// were last set. Until phase 3 this test pinned the ride-v4 state of commit 76c9a0c; phase 3
// changed the rules on purpose, so the reference is a replay of the input log. Re-recorded after
// gate C (2026-11-22): faster tempo, stronger push/brake, trick boost, push gaps and stones; the
// bot now pushes and brakes where the markings ask, and its run has no SPECIAL any more.
// Re-recorded after the second showing of gate C (2026-11-22): push rate 3.5 → 5/s, air control
// (±0.15 around the take-off factor while A/D stay held, instead of 0.25 s of the take-off key),
// push gaps and brake spans count the air reach, the bot keeps its key held through the flight, and
// the digest carries the rider's offset in the frame. Same landings and banks as before; the grind
// time and the distance differ because the course and the flights moved.
// Phase 5 blocks (2026-11-22): the digest counts beats, cassettes and cleared obstacles; the old
// course has none, so the ride is unchanged and only the three zero counters were added.
// Re-recorded in phase 5 (2026-11-22): the course is now laid from the chunk library with stage
// gates (sim/chunks/), longer platforms (airtime share 61 % -> 46 %), rails of 2.4 to 3.2 s; the
// bot drives the same rules and rides 90 s without a fall, collecting 40 beats (every chunk opens with an arc) and three cassettes.
// Re-recorded in phase 5 part 2 (2026-11-22): flow per CLEAN/PERFECT landing 10/18 -> 16/28 and
// trick boost decay 3 -> 1.2 %/s (tricks bring tempo again on the chunk course). Same course and
// the same bot; it now ends the 90 s faster (flow 23, boost 6.9 %), one more PERFECT landing.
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
  score: 17270,
  points: 15736,
  distance: 1534358330,
  y: 653607,
  speed: 24805440,
  flow: 23416667,
  boost: 69200,
  offset: 3882603,
  links: 1,
  pending: 675,
  stance: 0,
  stats: {
    lands: 27,
    perfect: 9,
    clean: 12,
    sketchy: 3,
    bails: 3,
    rails: 3,
    specials: 0,
    banks: 12,
    airTime: 38366667,
    grindTime: 5100000,
    longestGrind: 1950000,
    beats: 38,
    cassettes: 3,
    gaps: 1,
  },
});

test("the fixture is a valid input log for the capture seed", () => {
  assert.equal(fixture.seed, GOLDEN.seed);
  assert.equal(fixture.ticks, GOLDEN.ticks);
  assert.ok(isValidLog(fixture.log));
  // Phase 5: longer platforms, fewer jumps in 90 s (138 log entries, before about 200).
  assert.ok(fixture.log.length > 120);
});

test("same seed and input log give the recorded ride-v5 state", () => {
  const run = playReplay(fixture.seed, fixture.log, fixture.ticks);
  assert.deepEqual(stateDigest(run), REFERENCE_RIDE_V5);
});
