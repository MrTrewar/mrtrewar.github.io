// Key cues over the rider (spec 10): only when the action is needed.
import assert from "node:assert/strict";
import test from "node:test";

import { Run } from "../sim/run.mjs";
import { STRINGS } from "../i18n/strings.de.mjs";
import { actionCue, cueWords } from "../ui/cue.mjs";

const surface = (id, at, length, extra = {}) => ({
  id,
  at,
  length,
  y: 0,
  ...extra,
});

function runAt(distance, entities, extra = {}) {
  return { distance, speed: 13, support: 1, entities, grind: null, ...extra };
}

test("a push gap ahead asks for push within 1.3 s of the edge, not earlier", () => {
  const entities = [
    surface(1, 50, 40),
    surface(2, 100, 20, { demand: "push" }),
  ];
  assert.equal(actionCue(runAt(70 - 13 * 1.2, entities)), "push");
  assert.equal(actionCue(runAt(70 - 13 * 1.5, entities)), null);
});

test("brake stones and brake targets ask for brake, also while on the stones", () => {
  const stones = [surface(1, 50, 40), surface(2, 80, 2, { motif: "stone" })];
  assert.equal(actionCue(runAt(65, stones)), "brake");
  const onStone = [surface(1, 50, 4, { motif: "brake" }), surface(2, 60, 2)];
  assert.equal(actionCue(runAt(51, onStone)), "brake");
});

test("free gaps, the air and an open rail ask for nothing; a rail end asks for the jump", () => {
  const free = [surface(1, 50, 40), surface(2, 100, 20)];
  assert.equal(actionCue(runAt(65, free)), null);
  assert.equal(actionCue(runAt(65, free, { support: null })), null);
  assert.equal(actionCue(runAt(65, free, { grind: { ending: false } })), null);
  assert.equal(actionCue(runAt(65, free, { grind: { ending: true } })), "jump");
});

test("the start of a real run asks for nothing during the warm-up", () => {
  const run = new Run(3892833116, () => {});
  assert.equal(actionCue(run), null);
});

// Phase 5 (2026-11-22): on touch the key cap is the button's word, the cue must not repeat it.
test("touch cues never repeat the button name shown as the key cap", () => {
  const buttons = { hop: "jump", "hop-push": "jump", "hop-brake": "jump", jump: "jump", flip: "flip", release: "flip" };
  for (const [cue, action] of Object.entries(buttons)) {
    const button = STRINGS.touch[action];
    const words = cueWords(cue, true);
    assert.ok(!words.includes(button), `${cue}: ${button} ${words}`);
    assert.ok(!words.includes(button.slice(0, 3)), `${cue}: ${button} ${words}`);
  }
  assert.equal(cueWords("flip", false), "FLIP HALTEN");
  assert.equal(cueWords("flip", true), "HALTEN");
});
