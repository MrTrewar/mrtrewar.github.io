// Behaviour of ride-v4 that ride-v5 keeps, carried over from simulation.test.mjs, wild-lines.test.mjs
// and precision-lines.test.mjs (those files tested the ride-v4 rules and are gone since phase 3).
import assert from "node:assert/strict";
import test from "node:test";

import { PUSH } from "../sim/constants.mjs";
import { addTrick } from "../sim/scoring.mjs";
import {
  emptyRun,
  jumpAndLand,
  seconds,
  step,
  untilLanded,
} from "./sim-helpers.mjs";

test("a thin elevated rail catches a fast downward crossing", () => {
  const run = emptyRun({ length: 0 });
  const rail = run.addSurface("rail", { at: 0.3, y: 1, length: 3, width: 0.2 });
  run.y = 3;
  run.vy = -30;
  run.didJump = true;
  run.air = {
    time: 0,
    flip: null,
    spin: null,
    grab: null,
    jumpHold: null,
    lastRelease: null,
    started: false,
    special: false,
    stance: 0,
  };
  untilLanded(run, 10);
  assert.equal(run.rail, rail.id);
  assert.equal(run.y, 1);
});

test("a rail cannot hold the rider beyond its end", () => {
  const run = emptyRun({ length: 0 });
  run.addSurface("rail", { at: 2, y: 0, length: 4, width: 0.2 });
  run.support = run.rail = run.entities[0].id;
  run.grind = { type: "fiftyfifty", upper: 1, time: 0, ending: false };
  seconds(run, 1);
  assert.equal(run.rail, null);
  assert.ok(run.distance > 4);
});

test("a fall drops only the open combo, banked points stay", () => {
  const run = emptyRun({ length: 10 });
  run.points = 400;
  addTrick(run.combo, "kickflip", 100);
  seconds(run, 3);
  assert.equal(run.dead, true);
  assert.equal(run.points, 400);
  assert.equal(run.lostCombo, 100);
  assert.equal(run.combo.links, 0);
});

test("trick input changes neither the course nor the flight path", () => {
  const plain = emptyRun({ seed: 4 });
  const tricky = emptyRun({ seed: 4 });
  jumpAndLand(plain);
  jumpAndLand(tricky, (run, tick) =>
    run.setAction("flip", tick > 2 && tick < 8),
  );
  assert.equal(tricky.distance, plain.distance);
  assert.equal(tricky.y, plain.y);
  assert.deepEqual(tricky.entities, plain.entities);
});

// ride-v5 sets the range before the take-off. Gate C: push and brake span 0.5…1.45 instead of
// 0.85…1.15, so the ratio is about 2.9 instead of 1.35. Since the second showing of gate C air
// control adds AIR.span while the key stays held (sim-physics.test.mjs), so the key is released
// right after the take-off here: the factor then stays at its take-off value.
test("pushing before the take-off flies almost three times as far as braking", () => {
  const range = (action) => {
    const run = emptyRun({ length: 200 });
    run.setAction(action, true);
    step(run, 30);
    const takeoff = run.distance;
    jumpAndLand(run, (rider) => rider.setAction(action, false));
    return run.distance - takeoff;
  };
  const ratio = range("push") / range("brake");
  assert.ok(Math.abs(ratio - PUSH.max / PUSH.min) < 0.02, String(ratio));
});
