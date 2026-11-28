// The angel's power-up display (phase 6 round 2): every kind that can drop has a callout, every
// kind that keeps running has a chip with its name, and a chip shows the level or the seconds
// left, nothing while the kind is not running.
import assert from "node:assert/strict";
import test from "node:test";

import { DROPS, POWER } from "../angel/constants.mjs";
import { createPower } from "../angel/power.mjs";
import { ANGEL } from "../i18n/angel.de.mjs";
import { chipText } from "../ui/angel-powers.mjs";

const KINDS = Object.keys(DROPS.weights);
// The shock wave strikes at once and never shows as running.
const RUNNING = KINDS.filter((kind) => kind !== "shock");

test("every power-up has a callout and every running one a chip name", () => {
  assert.equal(KINDS.length, 9);
  for (const kind of KINDS)
    assert.ok(ANGEL.callouts[kind]?.length > 3, `callout of ${kind}`);
  for (const kind of RUNNING)
    assert.ok(ANGEL.chips[kind]?.length > 3, `chip name of ${kind}`);
  assert.deepEqual(Object.keys(ANGEL.chips).sort(), [...RUNNING].sort());
  for (const kind of ["pierce", "homing", "slow", "double", "wing"])
    assert.match(ANGEL.callouts[kind], /\{seconds\}/, `${kind} names its time`);
  for (const kind of ["rate", "spread", "shield", "wing"])
    assert.match(ANGEL.callouts[kind], /\{level\}/, `${kind} names its level`);
});

test("no chip shows while nothing runs", () => {
  const power = createPower();
  for (const kind of RUNNING) assert.equal(chipText(kind, power), "", kind);
});

test("levelled kinds and the shield show their level out of the top one", () => {
  const power = { ...createPower(), rate: 2, spread: 3, shield: 1 };
  assert.equal(chipText("rate", power), "2/3");
  assert.equal(chipText("spread", power), "3/3");
  assert.equal(chipText("shield", power), `1/${POWER.shieldMax}`);
});

test("timed kinds show the seconds left, rounded up, and vanish at zero", () => {
  const power = { ...createPower(), pierce: 7.2, slow: 0.1, double: 10 };
  assert.equal(chipText("pierce", power), "8 s");
  assert.equal(chipText("slow", power), "1 s");
  assert.equal(chipText("double", power), "10 s");
  assert.equal(chipText("homing", power), "");
});

test("wingmen show their number and the time they stay", () => {
  const power = { ...createPower(), wings: 2, wingsLeft: 8.5 };
  assert.equal(chipText("wing", power), "2/2 · 9 s");
  assert.equal(chipText("wing", { ...power, wings: 0 }), "");
});
