// Take-off planning for lab bots: aim at the middle of the take-off interval of the next target.
import {
  FIXED_STEP,
  farEdge,
  nextRequired,
  supportOf,
  takeoffInterval,
  upperRailOf,
} from "./run-copy.mjs";

// The surface the bot wants next: the upper rail of a fork when `wild`, else the required one.
export function plannedTarget(run, wild) {
  const support = supportOf(run);
  if (!support) return null;
  const required = nextRequired(run, support);
  if (!required) return null;
  const upper = wild ? upperRailOf(run.entities, required) : null;
  return { support, target: upper || required };
}

// Plan for the current support: where to press (distance) and the expected flight time.
// `shiftSeconds` moves the press by a timing error; the press lands one tick later.
export function planTakeoff(run, wild = false, shiftSeconds = 0) {
  const planned = plannedTarget(run, wild);
  if (!planned) return null;
  const interval = takeoffInterval(run, planned.support, planned.target);
  const aim = interval
    ? interval.middle
    : farEdge(planned.support) - run.speed * FIXED_STEP * 2;
  return {
    ...planned,
    interval,
    flight: interval?.flight ?? null,
    pressAt: aim - run.speed * FIXED_STEP + shiftSeconds * run.speed,
  };
}
