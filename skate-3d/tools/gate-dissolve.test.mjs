import test from "node:test";
import assert from "node:assert/strict";

import { GATE_DISSOLVE, GateDissolve } from "../gate-dissolve.mjs";
import { stageAt } from "../sim/physics.mjs";
import { STAGE_WORLDS, worldIndexOfStage } from "../sim/chunks/sequencer.mjs";
import { TEMPO } from "../sim/constants.mjs";
import { WORLDS } from "../worlds.mjs";

// Phase 5 replaced the score countdown (level-transition.mjs) by the stage gate: the stage picks
// the world, the change happens at the gate and dissolves in 0.5 s.
test("the stage picks the world: jungle, neon, dunes, then again as remix", () => {
  assert.deepEqual(WORLDS.map((world) => world.id), [...STAGE_WORLDS]);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(worldIndexOfStage), [0, 1, 2, 0, 1, 2, 0]);
});

test("the world changes exactly at the stage boundary", () => {
  const boundary = TEMPO.stageLength;
  assert.equal(worldIndexOfStage(stageAt(boundary - 0.01)), 0);
  assert.equal(worldIndexOfStage(stageAt(boundary)), 1);
});

test("the dissolve runs from 0 to 1 within half a second", () => {
  const dissolve = new GateDissolve();
  assert.equal(dissolve.active, false);
  dissolve.start(10);
  assert.equal(dissolve.update(10), 0);
  assert.equal(dissolve.update(10 + GATE_DISSOLVE.seconds / 2), 0.5);
  assert.equal(dissolve.active, true);
  assert.equal(dissolve.update(10 + GATE_DISSOLVE.seconds), 1);
  assert.equal(dissolve.active, false);
  assert.equal(GATE_DISSOLVE.seconds, 0.5);
});

test("a held visual clock holds the dissolve and a reset ends it", () => {
  const dissolve = new GateDissolve();
  dissolve.start(4);
  assert.equal(dissolve.update(4.1), dissolve.update(4.1));
  dissolve.reset();
  assert.equal(dissolve.active, false);
  assert.equal(dissolve.update(9), 1);
});
