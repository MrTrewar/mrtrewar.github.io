// Test helpers for sim/: hand-built courses and timed inputs (not a test file itself).
import { FIXED_STEP } from "../sim/constants.mjs";
import { Run } from "../sim/run.mjs";

export const TICK = FIXED_STEP;
export const ticksFor = (seconds) => Math.round(seconds / FIXED_STEP);

// A run without the generated course: one long pad at height 0 unless `surfaces` says otherwise.
export function emptyRun({
  events = [],
  length = 5000,
  y = 0,
  seed = 10,
} = {}) {
  const run = new Run(seed, (event) => events.push(event));
  run.entities = [];
  run.lastRoute = { at: 1e9, length: 10, y: 0 };
  if (length > 0) {
    const pad = run.addSurface("platform", { at: length / 2 - 5, y, length });
    run.support = pad.id;
    run.y = y;
  } else run.support = null;
  return run;
}

export function step(run, ticks) {
  for (let index = 0; index < ticks && !run.dead; index++) run.tick(TICK);
}

export const seconds = (run, time) => step(run, ticksFor(time));

export function press(run, action, ticks = 1) {
  run.setAction(action, true);
  step(run, ticks);
  run.setAction(action, false);
}

// Holds `action` for `time` seconds, then releases it.
export const hold = (run, action, time) => press(run, action, ticksFor(time));

// Steps until the rider stands on a surface again (or `limit` ticks pass).
export function untilLanded(run, limit = 400) {
  for (let index = 0; index < limit && !run.dead; index++) {
    run.tick(TICK);
    if (run.support !== null) return index + 1;
  }
  return null;
}

// Taps jump, lets `during(run, tick)` set actions before every air tick and returns the landing
// (null when the flight was not judged). Tick 1 is the first tick after take-off.
export function jumpAndLand(run, during = () => {}) {
  run.setAction("jump", true);
  run.tick(TICK);
  run.setAction("jump", false);
  let ticks = 1;
  while (run.support === null && !run.dead && ticks < 400) {
    during(run, ticks);
    run.tick(TICK);
    ticks++;
  }
  return run.lastLanding;
}

// Holds `action` from air tick `from` for `count` ticks inside jumpAndLand.
export const holdBetween = (action, from, count) => (run, tick) =>
  run.setAction(action, tick >= from && tick < from + count);
