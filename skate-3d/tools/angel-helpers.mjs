// Shared helpers for the angel tests: a run without waves, ticking by seconds, an event log.
import { AngelRun } from "../angel/angel-run.mjs";

export const WIDTH = 20;
export const HEIGHT = 30;

export function quietRun(options = {}) {
  const events = [];
  const run = new AngelRun({
    seed: 11,
    width: WIDTH,
    height: HEIGHT,
    spawning: false,
    onEvent: (event) => events.push(event),
    ...options,
  });
  run.events = events;
  return run;
}

export function seconds(run, value) {
  const ticks = Math.round(value * 60);
  for (let tick = 0; tick < ticks; tick++) run.tick();
}

// Ticks until check() holds; fails after `limit` seconds.
export function until(run, check, limit = 20) {
  for (let tick = 0; tick < limit * 60; tick++) {
    if (check()) return run.time;
    run.tick();
  }
  throw new Error(`condition not met within ${limit} s`);
}

export const direction = (x, y) => {
  const length = Math.sqrt(x * x + y * y);
  return [x / length, y / length];
};

export const close = (a, b, tolerance = 1e-6) => Math.abs(a - b) <= tolerance;
