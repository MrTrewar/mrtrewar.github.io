// Assist mode (spec 10: tempo 80 %): the run and its course scale together, so the windows keep
// their length in seconds and a rider who follows the markings still gets through.
import assert from "node:assert/strict";
import test from "node:test";

import { FIXED_STEP, TEMPO } from "../sim/constants.mjs";
import { expectedBase } from "../sim/physics.mjs";
import { Run } from "../sim/run.mjs";
import { drive } from "./course-driver.mjs";

const ASSIST = 0.8;
const SEEDS = [11, 2024, 77777, 3892833116, 90210, 5];

function ride(seed, options, seconds) {
  const run = new Run(seed, () => {}, options);
  while (!run.dead && run.time < seconds) {
    const { axis, jump } = drive(run, false);
    run.setAction("push", axis > 0);
    run.setAction("brake", axis < 0);
    run.setAction("jump", jump);
    run.tick(FIXED_STEP);
  }
  return run;
}

test("the assist run starts and cruises at 80 % of the tempo", () => {
  assert.equal(
    new Run(5, () => {}, { tempoScale: ASSIST }).speed,
    TEMPO.rampFrom * ASSIST,
  );
  const run = ride(5, { tempoScale: ASSIST }, 3);
  assert.equal(run.dead, false);
  assert.ok(Math.abs(run.base - TEMPO.stageBase * ASSIST) < 1e-9, run.base);
});

// Within the first stage (stages stay at 520 m in both modes).
test("the expected base tempo scales with the assist factor, run-in included", () => {
  for (const distance of [0, 10, 18.4, 100, 400]) {
    const scaled = expectedBase(distance * ASSIST, ASSIST);
    assert.ok(
      Math.abs(scaled - expectedBase(distance) * ASSIST) < 1e-9,
      String(distance),
    );
  }
  assert.equal(expectedBase(600, 1), expectedBase(600));
});

test("a rider who follows the markings survives two minutes in assist mode", () => {
  for (const seed of SEEDS) {
    const run = ride(seed, { tempoScale: ASSIST }, 120);
    assert.equal(
      run.dead,
      false,
      `seed ${seed} at ${run.distance.toFixed(1)} m`,
    );
    const normal = ride(seed, {}, 120);
    assert.ok(
      run.distance < normal.distance * 0.9,
      "assist covers less ground",
    );
  }
});

test("a scripted run without assist keeps the normal course", () => {
  const plain = new Run(322);
  const options = new Run(322, () => {}, {});
  assert.deepEqual(plain.entities, options.entities);
});
