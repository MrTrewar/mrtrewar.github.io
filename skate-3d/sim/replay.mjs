// Input log of a run: [tick, action, down] in the order the actions arrived. Played back on the
// same seed it gives the same state (only + − × ÷ and Math.sqrt in the state code).
import { ACTIONS, FIXED_STEP } from "./constants.mjs";
import { Run } from "./run.mjs";

const ACTION_CODES = Object.freeze(
  Object.fromEntries(ACTIONS.map((a, i) => [a, i])),
);

export class ReplayRecorder {
  constructor(run, limit = 20000) {
    this.run = run;
    this.limit = limit;
    this.log = [];
  }

  // Records the action at the current tick and passes it to the run.
  setAction(action, down) {
    const changes = this.run.held[action] !== Boolean(down);
    this.run.setAction(action, down);
    if (!changes || this.log.length >= this.limit) return;
    this.log.push([this.run.ticks, ACTION_CODES[action], down ? 1 : 0]);
  }

  toJSON() {
    return { seed: this.run.initialSeed, log: this.log };
  }
}

export function isValidLog(log) {
  if (!Array.isArray(log)) return false;
  return log.every(
    (entry, index) =>
      Array.isArray(entry) &&
      entry.length === 3 &&
      Number.isSafeInteger(entry[0]) &&
      entry[0] >= 0 &&
      ACTIONS[entry[1]] !== undefined &&
      (entry[2] === 0 || entry[2] === 1) &&
      (index === 0 || entry[0] >= log[index - 1][0]),
  );
}

// Applies the log entries due before the next tick; returns the next cursor.
export function applyDue(run, log, cursor) {
  let next = cursor;
  while (next < log.length && log[next][0] <= run.ticks) {
    const [, code, down] = log[next];
    run.setAction(ACTIONS[code], down === 1);
    next += 1;
  }
  return next;
}

// Plays a log on a fresh run for `ticks` ticks (or until it dies).
export function playReplay(seed, log, ticks, onEvent) {
  const run = new Run(seed, onEvent);
  let cursor = 0;
  while (run.ticks < ticks && !run.dead) {
    cursor = applyDue(run, log, cursor);
    run.tick(FIXED_STEP);
  }
  return run;
}

// Compact fingerprint of the state that matters for a replay (positions rounded to 1 µm).
export function stateDigest(run) {
  const micro = (value) => Math.round(value * 1e6);
  return {
    ticks: run.ticks,
    dead: run.dead,
    score: run.score,
    points: run.points,
    distance: micro(run.distance),
    y: micro(run.y),
    speed: micro(run.speed),
    flow: micro(run.flow.value),
    boost: micro(run.boost),
    offset: micro(run.offset),
    links: run.combo.links,
    pending: run.pending,
    stance: run.stance,
    stats: {
      ...run.stats,
      airTime: micro(run.stats.airTime),
      grindTime: micro(run.stats.grindTime),
      longestGrind: micro(run.stats.longestGrind),
    },
  };
}
