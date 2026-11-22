// Combo, ring, flow bar and SPECIAL (spec 3.6). Replaces the ride-v4 multiplier and "roll calmly
// to bank" tests of simulation.test.mjs and wild-lines.test.mjs.
import assert from "node:assert/strict";
import test from "node:test";

import { FLOW } from "../sim/constants.mjs";
import { addFlow, flowStage, newFlow, tickFlow } from "../sim/flow.mjs";
import { addTrick, comboValue, newCombo } from "../sim/scoring.mjs";
import {
  emptyRun,
  holdBetween,
  jumpAndLand,
  seconds,
  step,
} from "./sim-helpers.mjs";

test("combo value is the sum of base points times the links, capped at 12", () => {
  const combo = newCombo();
  addTrick(combo, "a", 100);
  addTrick(combo, "b", 150);
  assert.equal(comboValue(combo), 500);
  for (let index = 0; index < 20; index++) addTrick(combo, `t${index}`, 10);
  assert.equal(combo.links, 22);
  assert.equal(comboValue(combo), (250 + 200) * 12);
});

test("the same trick in one combo counts 100, 75, 50 and 25 percent", () => {
  const combo = newCombo();
  const counted = [1, 2, 3, 4, 5].map(() => addTrick(combo, "kickflip", 100));
  assert.deepEqual(counted, [100, 75, 50, 25, 25]);
});

test("the ring banks the combo 1.0 s after a platform landing", () => {
  const events = [];
  const run = emptyRun({ events });
  jumpAndLand(run, holdBetween("flip", 1, 1));
  assert.ok(run.combo.ring > 0.98, "the ring starts at touchdown");
  seconds(run, 0.95);
  assert.equal(run.points, 0);
  seconds(run, 0.1);
  assert.equal(run.points, 100);
  assert.equal(run.pending, 0);
  assert.equal(events.filter((event) => event.type === "bank").length, 1);
});

test("a new trick before the ring runs out extends the combo", () => {
  const run = emptyRun();
  jumpAndLand(run, holdBetween("flip", 1, 1));
  seconds(run, 0.3);
  jumpAndLand(run, holdBetween("grab", 1, 30));
  assert.equal(run.points, 0);
  assert.equal(run.combo.links, 2);
  assert.equal(run.pending, (100 + 75) * 2);
});

test("a plain jump does not extend the combo: the ring banks in the air", () => {
  const run = emptyRun();
  jumpAndLand(run, holdBetween("flip", 1, 1));
  jumpAndLand(run);
  assert.equal(run.points, 100);
});

test("banking at least three links fills the flow bar by 12", () => {
  const run = emptyRun();
  for (let index = 0; index < 3; index++) {
    jumpAndLand(run, holdBetween("flip", 1, 1));
  }
  assert.equal(run.combo.links, 3);
  const before = run.flow.value;
  seconds(run, 1.1);
  // Since gate C the bar decays everywhere (5 per second): the 1.1 s cost 5.5 next to the bonus.
  const gained = run.flow.value - before;
  const expected = FLOW.bankBonus - FLOW.decayPerSecond * 1.1;
  assert.ok(Math.abs(gained - expected) < 0.2, `${gained} ≠ ${expected}`);
});

test("distance gives one point per metre", () => {
  const run = emptyRun();
  seconds(run, 10);
  assert.equal(run.score, Math.floor(run.distance));
});

// Until gate C the bar only fell to 34, so a rider stayed at Flow without tricks; now it empties.
test("flow decays by 5 per second down to 0 and has stages at 34 and 67", () => {
  const flow = newFlow();
  addFlow(flow, 50);
  assert.equal(flowStage(flow), 1);
  for (let index = 0; index < 60; index++) tickFlow(flow, 1 / 60);
  assert.ok(Math.abs(flow.value - (50 - FLOW.decayPerSecond)) < 1e-9);
  for (let index = 0; index < 600; index++) tickFlow(flow, 1 / 60);
  assert.equal(flow.value, 0);
  assert.equal(flowStage(flow), 0);
  addFlow(flow, 40);
  assert.equal(flowStage(flow), 1);
  addFlow(flow, 30);
  assert.equal(flowStage(flow), 2);
  addFlow(flow, -80);
  assert.equal(flowStage(flow), 0);
  for (let index = 0; index < 60; index++) tickFlow(flow, 1 / 60);
  assert.equal(flow.value, 0);
});

test("a full bar starts SPECIAL for 8 s, then the bar stands at 60", () => {
  const flow = newFlow();
  assert.equal(addFlow(flow, 100), true);
  assert.equal(flowStage(flow), 2);
  let ended = false;
  for (let index = 0; index < 8 * 60 + 2 && !ended; index++)
    ended = tickFlow(flow, 1 / 60);
  assert.equal(ended, true);
  assert.equal(flow.value, FLOW.afterSpecial);
});

test("SPECIAL doubles the points and turns a grab into a special", () => {
  const run = emptyRun();
  addFlow(run.flow, 100);
  step(run, 1);
  const landing = jumpAndLand(run, holdBetween("grab", 1, 30));
  assert.deepEqual(
    landing.tricks.map((trick) => trick.id),
    ["superman"],
  );
  assert.equal(landing.tricks[0].points, 75 * 2);
  assert.equal(run.stats.specials, 1);
});

test("reaching the end of a stage banks 500 × the stage number", async () => {
  const { Run } = await import("../sim/run.mjs");
  const { stageGoal } = await import("../sim/run-events.mjs");
  const events = [];
  const run = new Run(5, (event) => events.push(event));
  run.distance = 519.9;
  stageGoal(run, 0);
  assert.equal(run.points, 0);
  run.distance = 520.1;
  stageGoal(run, 0);
  assert.equal(run.points, 500);
  run.distance = 1040.2;
  stageGoal(run, 1);
  assert.equal(run.points, 1500);
  assert.deepEqual(
    events.filter((event) => event.type === "stage").map((event) => event.stage),
    [2, 3],
  );
});
