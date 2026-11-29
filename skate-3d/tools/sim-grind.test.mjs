// Grinds (spec 3.5): type from the direction, points and flow per second, the blinking rail end.
// Replaces the ride-v4 rail tests of simulation.test.mjs (self-balance, free rail steering).
import assert from "node:assert/strict";
import test from "node:test";

import { FLOW, GRIND, TEMPO } from "../sim/constants.mjs";
import {
  emptyRun,
  holdBetween,
  jumpAndLand,
  seconds,
  step,
} from "./sim-helpers.mjs";

function railRun({ length = 200, route, events = [] } = {}) {
  const run = emptyRun({ length: 0, events });
  run.time = 10;
  run.base = 9.5;
  const rail = run.addSurface("rail", {
    at: length / 2 - 1,
    y: 1,
    length,
    width: 0.18,
    route,
  });
  run.y = 1.05;
  run.vy = -3;
  return { run, rail };
}

test("the direction held at touchdown picks the grind", () => {
  for (const [action, type] of [
    [null, "fiftyfifty"],
    ["push", "nosegrind"],
    ["brake", "fiveo"],
    ["grab", "boardslide"],
  ]) {
    const { run, rail } = railRun();
    if (action) run.setAction(action, true);
    step(run, 1);
    assert.equal(run.rail, rail.id);
    assert.equal(run.grind.type, type);
    assert.equal(run.combo.names[0], `grind-${type}`);
  }
});

test("a grind gives 100 points to enter and 70 per second, upper rails 1.5 times", () => {
  for (const [route, factor] of [
    [undefined, 1],
    ["wild", GRIND.upperFactor],
  ]) {
    const { run } = railRun({ route });
    step(run, 1);
    seconds(run, 2);
    // The touchdown tick books the entry; every following tick 70 points per second.
    const expected = (100 + 70 * 2) * factor;
    assert.ok(
      Math.abs(run.combo.base - expected) < 0.5,
      `${run.combo.base} ${expected}`,
    );
    assert.equal(run.points, 0, "nothing is banked while grinding");
  }
});

// Gate C: the bar now decays by 5 per second everywhere, so a grind adds 9 per second (was 5).
test("grinding fills the flow bar faster than it decays and adds 3 % tempo", () => {
  const { run } = railRun();
  step(run, 1);
  seconds(run, 2);
  const net = (GRIND.flowPerSecond - FLOW.decayPerSecond) * 2;
  assert.ok(Math.abs(run.flow.value - net) < 0.2, String(run.flow.value));
  assert.ok(
    Math.abs(run.speed / (run.base * run.flowFactor) - TEMPO.grindFactor) <
      1e-9,
  );
});

test("the rail end signals in the last 0.6 s and the rider drops off it", () => {
  const events = [];
  const { run, rail } = railRun({ length: 40, events });
  step(run, 1);
  while (run.rail !== null && !run.grind.ending) step(run, 1);
  const remaining = (rail.at + rail.length / 2 - run.distance) / run.speed;
  assert.ok(remaining <= 0.6 + 1e-9 && remaining > 0.55, `${remaining}`);
  while (run.rail !== null) step(run, 1);
  assert.equal(run.support, null);
  assert.equal(events.filter((event) => event.type === "rail-end").length, 1);
});

test("jumping off a rail with a trick adds a link to the grind combo", () => {
  const { run } = railRun({ length: 6 });
  step(run, 1);
  run.addSurface("platform", { at: 26, y: 1, length: 40, width: 1.7 });
  const landing = jumpAndLand(run, holdBetween("flip", 1, 1));
  assert.equal(landing.quality, "clean");
  assert.deepEqual(run.combo.names, ["grind-fiftyfifty", "kickflip"]);
});
