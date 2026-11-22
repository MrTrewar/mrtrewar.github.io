// ride-v5 movement (spec 3.2): world position, tempo per stage, push and brake with inertia,
// jump arc, coyote time and jump buffer. Replaces the ride-v4 steering tests of simulation.test.mjs.
import assert from "node:assert/strict";
import test from "node:test";

import { AIR, PHYSICS, PUSH, TEMPO } from "../sim/constants.mjs";
import { airtime, expectedBase, stageBase } from "../sim/physics.mjs";
import { Run } from "../sim/run.mjs";
import {
  emptyRun,
  seconds,
  step,
  ticksFor,
  untilLanded,
} from "./sim-helpers.mjs";

const near = (actual, expected, tolerance, message) =>
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${message ?? ""} ${actual} ≠ ${expected} ± ${tolerance}`,
  );

test("the rider has a world position and no screen offset", () => {
  const run = emptyRun();
  assert.equal("x" in run, false);
  const before = run.distance;
  step(run, 1);
  near(run.distance - before, run.speed / 60, 1e-12);
});

// Gate C (2026-11-22) replaced the values: run-in 7.5 → 9.5 m/s in 6 s became 10 → 13 m/s in 2 s,
// the stage step 1.1 became 1.5 up to 19 m/s, the flow factors 1.12/1.25 became 1.05/1.1 and
// push/brake ±15 % at 0.9/s (air ±5 %) became 0.5…1.45 at 3.5/s, also early in the flight while
// the key of the take-off stays held.
test("a run rolls in from 10 to 13 m/s within the first 2 s", () => {
  const run = emptyRun();
  near(run.speed, TEMPO.rampFrom, 0.06, "start");
  seconds(run, 1);
  near(run.speed, (TEMPO.rampFrom + TEMPO.stageBase) / 2, 0.06, "halfway");
  seconds(run, 1.1);
  near(run.speed, TEMPO.stageBase, 0.01, "after the run-in");
});

test("the base tempo grows by 1.5 m/s per stage and caps at 19 m/s", () => {
  assert.deepEqual(
    [0, 1, 2, 3, 4, 5, 9].map((stage) => Number(stageBase(stage).toFixed(2))),
    [13, 14.5, 16, 17.5, 19, 19, 19],
  );
  const run = emptyRun();
  seconds(run, 3);
  run.distance = TEMPO.stageLength + 1;
  step(run, 6);
  assert.ok(run.speed > 13 && run.speed < 14.5, "eases instead of jumping");
  seconds(run, 2);
  near(run.speed, 14.5, 0.01, "stage 2");
  assert.equal(run.stage, 1);
});

test("flow stages multiply the tempo by 1.05 and 1.1", () => {
  const run = emptyRun();
  run.time = 10;
  run.base = TEMPO.stageMax;
  run.distance = TEMPO.stageLength * 7;
  run.flow.value = 95;
  seconds(run, 0.5);
  near(run.speed, TEMPO.stageMax * 1.1, 1e-9, "fire");
  run.flow.value = 60;
  seconds(run, 0.5);
  near(run.speed, TEMPO.stageMax * 1.05, 1e-9, "flow");
});

test("pushing and braking span 0.5 to 1.45 of the tempo and react within 0.3 s", () => {
  const run = emptyRun();
  seconds(run, 3);
  run.setAction("brake", true);
  seconds(run, 0.2);
  near(run.push, PUSH.min, 1e-9, "full brake after 0.2 s");
  near(run.speed, run.base * PUSH.min, 1e-9);
  run.setAction("brake", false);
  run.setAction("push", true);
  let ticks = 0;
  while (run.push < PUSH.max && ticks < 60) {
    step(run, 1);
    ticks++;
  }
  near(ticks / 60, (PUSH.max - PUSH.min) / PUSH.rate, 1.5 / 60, "brake to push");
  assert.ok(ticks / 60 <= 0.3);
  near(run.speed, run.base * PUSH.max, 1e-9);
  run.setAction("push", false);
  step(run, 3);
  assert.ok(run.push > 1 && run.push < PUSH.max, "eases back, no snap");
  seconds(run, 0.2);
  near(run.push, 1, 1e-9, "back to neutral");
});

// Gate C, second showing (2026-11-22): air control. In a jump A/D move the push factor by at most
// AIR.span around its take-off value at AIR.rate (a third of a ground push); on release it returns
// there, so a short tap for a trick variant (heelflip, melon …) barely changes the flight.
const takeOff = (run) => {
  run.setAction("jump", true);
  step(run, 1);
  run.setAction("jump", false);
  assert.equal(run.support, null);
};

test("in a jump D raises the factor by at most the air span, at the air rate", () => {
  const run = emptyRun();
  seconds(run, 3);
  takeOff(run);
  run.setAction("push", true);
  seconds(run, 0.05);
  near(run.push, 1 + AIR.rate * 0.05, 1e-9, "air rate");
  seconds(run, 0.5);
  near(run.push, 1 + AIR.span, 1e-9, "air span");
  near(run.speed, run.launchTempo * run.push, 1e-12);
});

test("in a jump A lowers the factor by the air span, also below the ground brake", () => {
  const run = emptyRun();
  seconds(run, 3);
  run.setAction("brake", true);
  seconds(run, 0.3);
  takeOff(run);
  seconds(run, 0.5);
  near(run.push, PUSH.min - AIR.span, 1e-9);
  near(run.speed, run.launchTempo * run.push, 1e-12);
});

test("a push held through the take-off adds the air span to the full push", () => {
  const run = emptyRun();
  seconds(run, 3);
  run.setAction("push", true);
  seconds(run, 0.3);
  takeOff(run);
  seconds(run, 0.5);
  near(run.push, PUSH.max + AIR.span, 1e-9);
});

test("released in the air, the factor returns to its take-off value", () => {
  const run = emptyRun();
  seconds(run, 3);
  takeOff(run);
  run.setAction("brake", true);
  seconds(run, 0.1);
  run.setAction("brake", false);
  assert.ok(run.push < 1);
  seconds(run, 0.2);
  near(run.push, 1, 1e-12);
});

test("air control moves a flight by about a third of a ground push", () => {
  const landingAfter = (ground, air) => {
    const run = emptyRun();
    seconds(run, 3);
    if (ground) run.setAction(ground, true);
    seconds(run, 0.3);
    const start = run.distance;
    takeOff(run);
    if (air) run.setAction(air, true);
    untilLanded(run);
    return run.distance - start;
  };
  const plain = landingAfter(null, null);
  const air = landingAfter(null, "push") - plain;
  const ground = landingAfter("push", "push") - plain;
  const brake = plain - landingAfter(null, "brake");
  assert.ok(air > 1.5 && air < ground / 2.5, `air ${air}, ground ${ground}`);
  near(brake, air, 1e-6, "symmetric");
});

test("rolling off an edge without a jump keeps the factor", () => {
  const run = emptyRun({ length: 60 });
  seconds(run, 3);
  while (run.support !== null) step(run, 1);
  run.setAction("push", true);
  step(run, 5);
  assert.equal(run.push, 1);
});

test("a full jump on the same height flies 1.05 s and rises 4.4 units", () => {
  near(airtime(0), 1.05, 1e-9);
  const run = emptyRun();
  run.setAction("jump", true);
  step(run, 1);
  run.setAction("jump", false);
  let top = 0;
  let ticks = 1;
  while (run.support === null && ticks < 200) {
    step(run, 1);
    top = Math.max(top, run.y);
    ticks++;
  }
  near(ticks / 60, 1.05, 1.5 / 60, "flight time");
  near(top, (PHYSICS.jumpVelocity * PHYSICS.jumpVelocity) / 64, 0.02, "height");
});

test("jump input after an edge works only during coyote time", () => {
  for (const [delay, jumps] of [
    [0.1, true],
    [0.2, false],
  ]) {
    const run = emptyRun({ length: 6 });
    while (run.support !== null) step(run, 1);
    seconds(run, delay);
    run.setAction("jump", true);
    step(run, 1);
    run.setAction("jump", false);
    assert.equal(run.vy > 0, jumps, `delay ${delay}`);
  }
});

test("jump input shortly before landing is buffered", () => {
  for (const [early, jumps] of [
    [0.1, true],
    [0.3, false],
  ]) {
    const run = emptyRun();
    run.setAction("jump", true);
    step(run, 1);
    run.setAction("jump", false);
    seconds(run, 1.05 - early);
    assert.equal(run.support, null);
    run.setAction("jump", true);
    step(run, 1);
    run.setAction("jump", false);
    seconds(run, early + 0.02);
    assert.equal(run.vy > 0, jumps, `pressed ${early} s early`);
  }
});

test("a platform end drops into a real gap and only the fall kills", () => {
  const events = [];
  const run = emptyRun({ events, length: 6 });
  untilLanded(run, 1);
  while (run.support !== null) step(run, 1);
  step(run, 200);
  assert.equal(run.dead, true);
  assert.ok(run.y < PHYSICS.deathY);
  assert.equal(events.filter((event) => event.type === "crash").length, 1);
  const score = run.score;
  step(run, 60);
  assert.equal(run.score, score);
});

test("surfaces never catch a rider from underneath", () => {
  const run = emptyRun({ length: 0 });
  run.addSurface("platform", { at: 0, y: 2, length: 100 });
  run.y = 0;
  run.vy = 1;
  step(run, ticksFor(2));
  assert.equal(run.dead, true);
});

test("the generator expects the run-in tempo near the start", () => {
  near(expectedBase(0), TEMPO.rampFrom, 1e-9);
  near(expectedBase(23.1), 13, 0.01);
  near(expectedBase(600), 14.5, 1e-9);
  assert.equal(new Run(5).speed, TEMPO.rampFrom);
});

test("a brake let go just before the take-off keeps its tempo through the flight", () => {
  const run = emptyRun();
  seconds(run, 3);
  run.setAction("brake", true);
  seconds(run, 0.5);
  run.setAction("brake", false);
  step(run, 2);
  const braked = run.push;
  assert.ok(braked < 1, String(braked));
  run.setAction("jump", true);
  step(run, 1);
  run.setAction("jump", false);
  const atTakeoff = run.push;
  seconds(run, 0.3);
  near(run.push, atTakeoff, 1e-12);
});
