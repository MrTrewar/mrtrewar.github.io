// ride-v5 movement (spec 3.2): world position, tempo per stage, push and brake with inertia,
// jump arc, coyote time and jump buffer. Replaces the ride-v4 steering tests of simulation.test.mjs.
import assert from "node:assert/strict";
import test from "node:test";

import { PHYSICS, PUSH, TEMPO } from "../sim/constants.mjs";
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

test("a run rolls in from 7.5 to 9.5 m/s within the first 6 s", () => {
  const run = emptyRun();
  near(run.speed, TEMPO.rampFrom, 0.02, "start");
  seconds(run, 3);
  near(run.speed, 8.5, 0.05, "halfway");
  seconds(run, 3.1);
  near(run.speed, 9.5, 0.01, "after the run-in");
});

test("the base tempo grows per stage and caps at 16 m/s", () => {
  assert.deepEqual(
    [0, 1, 2, 5, 6, 9].map((stage) => Number(stageBase(stage).toFixed(2))),
    [9.5, 10.6, 11.7, 15, 16, 16],
  );
  const run = emptyRun();
  seconds(run, 7);
  run.distance = TEMPO.stageLength + 1;
  seconds(run, 0.5);
  assert.ok(run.speed > 9.5 && run.speed < 10.6, "eases instead of jumping");
  seconds(run, 3);
  near(run.speed, 10.6, 0.01, "stage 2");
  assert.equal(run.stage, 1);
});

test("flow stages multiply the tempo up to 20 m/s at the top stage", () => {
  const run = emptyRun();
  run.time = 10;
  run.base = 16;
  run.distance = TEMPO.stageLength * 7;
  run.flow.value = 80;
  seconds(run, 2);
  near(run.speed, 20, 1e-9, "fire");
  run.flow.value = 40;
  seconds(run, 2);
  near(run.speed, 16 * 1.12, 1e-9, "flow");
});

test("pushing and braking change the tempo with inertia, full range in 0.33 s", () => {
  const run = emptyRun();
  seconds(run, 7);
  run.setAction("brake", true);
  seconds(run, 0.5);
  near(run.push, PUSH.min, 1e-9);
  run.setAction("brake", false);
  run.setAction("push", true);
  let ticks = 0;
  while (run.push < PUSH.max && ticks < 60) {
    step(run, 1);
    ticks++;
  }
  near(ticks / 60, 0.33, 1.5 / 60, "brake to push");
  near(run.speed, run.base * PUSH.max, 1e-9);
  step(run, 1);
  assert.ok(run.push < PUSH.max + 1e-12);
  run.setAction("push", false);
  seconds(run, 0.1);
  assert.ok(run.push > 1 && run.push < PUSH.max, "eases back, no snap");
  seconds(run, 0.2);
  near(run.push, 1, 1e-9, "back to neutral");
});

test("in the air the push factor moves only ±0.05 around the take-off value", () => {
  const run = emptyRun();
  seconds(run, 7);
  run.setAction("push", true);
  seconds(run, 0.5);
  run.setAction("jump", true);
  step(run, 1);
  run.setAction("jump", false);
  assert.equal(run.support, null);
  near(run.launchPush, PUSH.max, 1e-9);
  run.setAction("push", false);
  run.setAction("brake", true);
  seconds(run, 0.5);
  near(run.push, PUSH.max - PUSH.airRange, 1e-9);
  const airSpeed = run.speed;
  near(airSpeed, run.launchBase * run.push, 1e-12);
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
  near(expectedBase(51), 9.5, 0.01);
  near(expectedBase(600), 10.6, 1e-9);
  assert.equal(new Run(5).speed, TEMPO.rampFrom);
});
