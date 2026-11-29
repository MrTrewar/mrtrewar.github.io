// Landing check PERFECT / CLEAN / SKETCHY / BAIL (spec 3.4). Replaces the ride-v4 catch-window
// tests of wild-lines.test.mjs (no LAND key any more) and the "ZU KURZ" special landings.
import assert from "node:assert/strict";
import test from "node:test";

import { FLOW, TEMPO } from "../sim/constants.mjs";
import { judgeLanding } from "../sim/landing.mjs";
import { newAir } from "../sim/tricks.mjs";
import {
  emptyRun,
  holdBetween,
  jumpAndLand,
  seconds,
  step,
} from "./sim-helpers.mjs";

const FLIGHT_TICKS = 63;
// Since gate C the bar decays every tick, also below 34 (it fell only above 34 before).
const decayed = (ticks) => (FLOW.decayPerSecond * ticks) / 60;
const near = (actual, expected) =>
  assert.ok(Math.abs(actual - expected) < 0.1, `${actual} ≠ ${expected}`);

test("a jump without a trick is not judged", () => {
  const run = emptyRun();
  run.flow.value = 20;
  assert.equal(jumpAndLand(run), null);
  near(run.flow.value, 20 - decayed(FLIGHT_TICKS + 1));
  assert.equal(run.stats.lands, 0);
});

test("CLEAN: every component safe, points count and flow +10", () => {
  const run = emptyRun();
  const landing = jumpAndLand(run, holdBetween("flip", 1, 1));
  assert.equal(landing.quality, "clean");
  near(run.flow.value, FLOW.clean - decayed(1));
  assert.equal(run.combo.links, 1);
  assert.equal(run.pending, 100);
});

test("PERFECT: the last trick key released in the last 0.2 s before touchdown", () => {
  const grab = emptyRun();
  const landing = jumpAndLand(grab, holdBetween("grab", 1, FLIGHT_TICKS - 10));
  assert.equal(landing.quality, "perfect");
  near(grab.flow.value, FLOW.perfect - decayed(1));
  assert.equal(
    landing.points,
    Math.round((150 * (FLIGHT_TICKS - 10)) / 60) * 1.5,
  );
  const flip = emptyRun();
  const late = jumpAndLand(flip, holdBetween("flip", 1, 54));
  assert.deepEqual(
    late.tricks.map((trick) => trick.id),
    ["triplekickflip"],
  );
  assert.equal(late.quality, "perfect");
});

test("SKETCHY: a grab released too late halves the points and adds no link", () => {
  const run = emptyRun();
  run.flow.value = 30;
  const landing = jumpAndLand(run, holdBetween("grab", 1, FLIGHT_TICKS - 3));
  assert.equal(landing.quality, "sketchy");
  assert.equal(run.combo.links, 0);
  assert.ok(run.combo.base > 0);
  near(run.flow.value, 30 - decayed(FLIGHT_TICKS + 1) + FLOW.sketchy);
});

test("SKETCHY and BAIL by the angle of one or two components", () => {
  const air = newAir();
  air.spin = {
    halves: 2.25,
    target: 2,
    held: false,
    side: "frontside",
    direction: 0,
  };
  assert.equal(judgeLanding(air), "sketchy");
  air.spin.halves = 2.4;
  assert.equal(judgeLanding(air), "bail");
  air.spin.halves = 2.1;
  assert.equal(judgeLanding(air), "clean");
  air.flip = { turns: 1.1, target: 1, held: false, variant: "kick" };
  air.spin.halves = 2.25;
  assert.equal(judgeLanding(air), "bail");
});

test("BAIL: still holding at touchdown slows the run but never kills", () => {
  const events = [];
  const run = emptyRun({ events });
  seconds(run, 7);
  jumpAndLand(run, holdBetween("flip", 1, 1));
  assert.equal(run.combo.links, 1);
  run.flow.value = 60;
  const before = run.base * run.flowFactor;
  const landing = jumpAndLand(run, holdBetween("flip", 1, 200));
  assert.equal(landing.quality, "bail");
  assert.equal(run.dead, false);
  assert.equal(run.combo.links, 0);
  assert.equal(run.lostCombo, 100);
  // 1.05 s of decay (since gate C 5 per second over the whole bar), then the bail.
  near(run.flow.value, 60 - decayed(FLIGHT_TICKS + 1) + FLOW.bail);
  step(run, 1);
  assert.ok(
    Math.abs(run.speed / (run.base * run.flowFactor) - TEMPO.bailFactor) < 1e-9,
  );
  seconds(run, 1.2);
  assert.ok(Math.abs(run.speed - run.base * run.flowFactor) < 1e-9);
  assert.ok(before > 0);
  assert.equal(
    events.some((event) => event.type === "crash"),
    false,
  );
});

test("a bail drops the open combo", () => {
  const run = emptyRun();
  jumpAndLand(run, holdBetween("flip", 1, 1));
  run.combo.ring = null;
  jumpAndLand(run, holdBetween("flip", 1, 1));
  assert.equal(run.combo.links, 2);
  run.combo.ring = null;
  jumpAndLand(run, holdBetween("flip", 1, 200));
  assert.equal(run.combo.links, 0);
  assert.ok(run.lostCombo > 0);
  assert.equal(run.points, 0);
});

test("a 180 landing switches the stance and earns a small switch bonus", () => {
  const run = emptyRun();
  run.setAction("jump", true);
  step(run, Math.round((0.12 + 0.26 * 1.2) * 60));
  run.setAction("jump", false);
  while (run.support === null) step(run, 1);
  assert.equal(run.stance, 1);
  assert.equal(run.lastLanding.switched, true);
  assert.equal(run.lastLanding.tricks[0].base, 100 + 50);
});
