// Hold builds up, release catches (spec 3.3), one rule per test. Replaces the random trick pool
// tests of simulation.test.mjs and pro-tricks.test.mjs: tricks are no longer drawn by chance.
import assert from "node:assert/strict";
import test from "node:test";

import { TRICK } from "../sim/constants.mjs";
import { newAir, trickPieces, updateTricks } from "../sim/tricks.mjs";
import {
  emptyRun,
  holdBetween,
  jumpAndLand,
  step,
  ticksFor,
} from "./sim-helpers.mjs";

const ids = (landing) => landing?.tricks.map((trick) => trick.id) ?? [];

// Jumps with the jump key held for `holdSeconds`, then lets `during` act; returns the landing.
function spinJump(run, holdSeconds, during = () => {}) {
  run.setAction("jump", true);
  const holdTicks = ticksFor(holdSeconds);
  let tick = 0;
  while ((tick === 0 || run.support === null) && tick < 400) {
    if (tick === holdTicks) run.setAction("jump", false);
    during(run, tick);
    step(run, 1);
    tick++;
  }
  run.setAction("jump", false);
  return run.lastLanding;
}

test("a tap on flip gives exactly one kickflip", () => {
  const landing = jumpAndLand(emptyRun(), holdBetween("flip", 1, 1));
  assert.deepEqual(ids(landing), ["kickflip"]);
  assert.equal(landing.quality, "clean");
});

test("holding flip on gives the next turn", () => {
  const landing = jumpAndLand(
    emptyRun(),
    holdBetween("flip", 1, ticksFor(0.52)),
  );
  assert.deepEqual(ids(landing), ["doublekickflip"]);
});

test("a flip held just past one turn turns back and stays a single kickflip", () => {
  const run = emptyRun();
  const landing = jumpAndLand(run, holdBetween("flip", 1, ticksFor(0.4)));
  assert.deepEqual(ids(landing), ["kickflip"]);
  assert.equal(landing.quality, "clean");
});

test("releasing past the half finishes the running turn", () => {
  const air = newAir();
  const input = (flip) => ({
    held: { flip },
    pressed: { flip },
    axis: 0,
    rising: true,
  });
  updateTricks(air, input(true), 0);
  updateTricks(air, input(true), TRICK.flipSeconds * 1.6);
  updateTricks(air, { ...input(false), pressed: {} }, 0);
  assert.equal(air.flip.target, 2);
  for (let index = 0; index < 30; index++)
    updateTricks(air, { ...input(false), pressed: {} }, 1 / 60);
  assert.equal(air.flip.turns, 2);
});

test("the direction at the press picks the flip variant", () => {
  for (const [action, expected] of [
    ["brake", "heelflip"],
    ["push", "shuvit"],
  ]) {
    const run = emptyRun();
    run.setAction(action, true);
    const landing = jumpAndLand(run, holdBetween("flip", 1, 1));
    assert.deepEqual(ids(landing), [expected]);
  }
});

test("holding jump in the air spins in half turns of 0.26 s", () => {
  const landing = spinJump(emptyRun(), 0.12 + 0.26 * 1.8);
  assert.deepEqual(ids(landing), ["frontside360"]);
  const back = emptyRun();
  back.setAction("brake", true);
  assert.deepEqual(ids(spinJump(back, 0.12 + 0.26 * 1.8)), ["backside360"]);
});

test("a short accidental hold of jump stays without consequence", () => {
  for (const holdSeconds of [0.08, 0.2]) {
    const run = emptyRun();
    const landing = spinJump(run, holdSeconds);
    assert.equal(landing, null, `${holdSeconds} s`);
    assert.equal(run.stance, 0);
    assert.equal(run.stats.bails + run.stats.sketchy, 0);
  }
});

test("a released spin snaps to the next half turn within 0.1 s", () => {
  const air = newAir({ jumpHeld: true });
  const held = { jump: true };
  updateTricks(
    air,
    { held, pressed: {}, axis: 0, rising: true },
    TRICK.spinDelay,
  );
  updateTricks(air, { held, pressed: {}, axis: 0, rising: true }, 0.26 * 1.5);
  updateTricks(air, { held: {}, pressed: {}, axis: 0, rising: true }, 0);
  let time = 0;
  while (air.spin.halves !== air.spin.target && time < 1) {
    updateTricks(
      air,
      { held: {}, pressed: {}, axis: 0, rising: false },
      1 / 60,
    );
    time += 1 / 60;
  }
  assert.ok(time <= 0.1 + 1e-9, `${time} s`);
  assert.equal(air.spin.halves, 2);
});

test("flip and spin go together: kickflip with a 180 is a varial kickflip", () => {
  const landing = spinJump(
    emptyRun(),
    0.12 + 0.26 * 1.2,
    holdBetween("flip", 2, 1),
  );
  assert.deepEqual(ids(landing), ["varial"]);
});

test("a grab shows its pose after 0.1 s and scores from 0.25 s", () => {
  assert.equal(jumpAndLand(emptyRun(), holdBetween("grab", 1, 4)), null);
  const air = newAir();
  updateTricks(
    air,
    { held: { grab: true }, pressed: { grab: true }, axis: 0 },
    0.05,
  );
  assert.equal(air.grab.posed, false);
  updateTricks(air, { held: { grab: true }, pressed: {}, axis: 0 }, 0.06);
  assert.equal(air.grab.posed, true);
  assert.deepEqual(trickPieces(air), []);
  const landing = jumpAndLand(
    emptyRun(),
    holdBetween("grab", 1, ticksFor(0.5)),
  );
  assert.deepEqual(ids(landing), ["indygrab"]);
  assert.equal(landing.tricks[0].base, 75);
});

test("grab variants follow the direction and grab plus spin is named like Indy 360", () => {
  const nose = emptyRun();
  nose.setAction("push", true);
  assert.deepEqual(
    ids(jumpAndLand(nose, holdBetween("grab", 1, ticksFor(0.4)))),
    ["nosegrab"],
  );
  const melon = emptyRun();
  melon.setAction("brake", true);
  assert.deepEqual(
    ids(jumpAndLand(melon, holdBetween("grab", 1, ticksFor(0.4)))),
    ["melongrab"],
  );
  const spinning = spinJump(
    emptyRun(),
    0.12 + 0.26 * 1.8,
    holdBetween("grab", 2, ticksFor(0.4)),
  );
  assert.deepEqual(ids(spinning), ["indygrab360"]);
});

test("flip and grab only one after the other, never at the same time", () => {
  const during = (run, tick) => {
    run.setAction("flip", tick === 1);
    run.setAction(
      "grab",
      (tick >= 3 && tick < 10) || (tick >= 24 && tick < 50),
    );
  };
  const landing = jumpAndLand(emptyRun(), during);
  assert.deepEqual(ids(landing), ["kickflip", "indygrab"]);
  assert.equal(landing.tricks.length, 2);
});
