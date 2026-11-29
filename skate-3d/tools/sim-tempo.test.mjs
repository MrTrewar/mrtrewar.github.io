// Tempo as reward (spec 3.2 and 3.6, since gate C on 2026-11-22): every landed trick adds a tempo
// boost (PERFECT most, SKETCHY least), a bail removes it and slows, braking spends it, and without
// tricks the rider falls back to the stage base, never below it (the floor of the tempo).
import assert from "node:assert/strict";
import test from "node:test";

import { BOOST, FLOW, PUSH, TEMPO } from "../sim/constants.mjs";
import {
  emptyRun,
  holdBetween,
  jumpAndLand,
  seconds,
  step,
} from "./sim-helpers.mjs";

const near = (actual, expected, tolerance, message) =>
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${message ?? ""} ${actual} ≠ ${expected} ± ${tolerance}`,
  );

// A rider after the run-in; flight ticks of a plain jump (1.05 s).
function cruisingRun() {
  const run = emptyRun();
  seconds(run, 3);
  return run;
}
const FLIGHT = 0.05 * 60;

test("a CLEAN landing adds the clean boost to the tempo", () => {
  const run = cruisingRun();
  const landing = jumpAndLand(run, holdBetween("flip", 1, 1));
  assert.equal(landing.quality, "clean");
  near(run.boost, BOOST.clean, 1e-9);
  step(run, 1);
  near(run.speed, run.base * run.flowFactor * (1 + run.boost), 1e-9);
  assert.ok(run.speed > TEMPO.stageBase * 1.04, String(run.speed));
});

test("a PERFECT landing boosts more than a CLEAN one, a SKETCHY one less", () => {
  const perfect = cruisingRun();
  assert.equal(
    jumpAndLand(perfect, holdBetween("grab", 1, 53)).quality,
    "perfect",
  );
  const sketchy = cruisingRun();
  assert.equal(
    jumpAndLand(sketchy, holdBetween("grab", 1, 60)).quality,
    "sketchy",
  );
  near(perfect.boost, BOOST.perfect, 1e-9);
  near(sketchy.boost, BOOST.sketchy, 1e-9);
  assert.ok(BOOST.perfect > BOOST.clean && BOOST.clean > BOOST.sketchy);
  assert.ok(BOOST.sketchy > 0);
});

test("a plain jump without a trick gives no boost", () => {
  const run = cruisingRun();
  jumpAndLand(run);
  assert.equal(run.boost, 0);
});

test("boosts add up to the cap", () => {
  const run = cruisingRun();
  for (let index = 0; index < 4; index++)
    jumpAndLand(run, holdBetween("grab", 1, 53));
  near(run.boost, BOOST.max, 1e-9);
});

test("a BAIL removes the boost and slows the run as before", () => {
  const run = cruisingRun();
  jumpAndLand(run, holdBetween("flip", 1, 1));
  assert.ok(run.boost > 0);
  const landing = jumpAndLand(run, holdBetween("flip", 1, 200));
  assert.equal(landing.quality, "bail");
  assert.equal(run.boost, 0);
  step(run, 1);
  near(run.speed / (run.base * run.flowFactor), TEMPO.bailFactor, 1e-9);
});

test("the boost fades without tricks and braking spends it at once", () => {
  const fading = cruisingRun();
  jumpAndLand(fading, holdBetween("flip", 1, 1));
  seconds(fading, 1);
  near(fading.boost, BOOST.clean - BOOST.decayPerSecond, 1e-6);
  const braking = cruisingRun();
  jumpAndLand(braking, holdBetween("flip", 1, 1));
  braking.setAction("brake", true);
  seconds(braking, BOOST.clean / BOOST.brakeDecayPerSecond + 0.05);
  assert.equal(braking.boost, 0);
});

test("without tricks the flow bar empties and the tempo falls back to the stage base", () => {
  const run = cruisingRun();
  run.flow.value = 90;
  run.boost = BOOST.max;
  seconds(run, FLOW.max / FLOW.decayPerSecond + 2);
  assert.equal(run.flow.value, 0);
  assert.equal(run.flowStage, 0);
  near(run.speed, TEMPO.stageBase, 1e-9, "the stage base is the floor");
  seconds(run, 10);
  near(run.speed, TEMPO.stageBase, 1e-9, "and it stays there");
});

test("braking during a bail never drops below half the tempo", () => {
  const run = cruisingRun();
  run.setAction("brake", true);
  run.sinceBail = 0;
  seconds(run, 0.3);
  assert.equal(run.push, PUSH.min);
  assert.ok(PUSH.min * TEMPO.bailFactor < TEMPO.minFactor);
  near(run.speed, run.base * TEMPO.minFactor, 1e-9);
});

test("a flight keeps the tempo of its take-off", () => {
  const run = cruisingRun();
  run.flow.value = 70;
  seconds(run, 1);
  run.setAction("jump", true);
  step(run, 1);
  run.setAction("jump", false);
  const takeoff = run.speed;
  run.flow.value = 0;
  step(run, FLIGHT + 20);
  assert.equal(run.support, null);
  near(run.speed, takeoff, 1e-12);
});

test("pushing shakes a bail off three times faster", () => {
  const recovered = (action) => {
    const run = cruisingRun();
    if (action) run.setAction(action, true);
    run.sinceBail = 0;
    step(run, 1);
    let ticks = 1;
    while (run.speed < run.base * run.push - 1e-9 && ticks < 200) {
      step(run, 1);
      ticks++;
    }
    return ticks / 60;
  };
  const plain = recovered(null);
  near(plain, TEMPO.bailSeconds + TEMPO.bailRecovery, 2 / 60);
  near(recovered("push"), plain / TEMPO.bailPushRecovery, 2 / 60);
});
