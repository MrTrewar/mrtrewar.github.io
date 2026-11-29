// Read-only helpers of the ride-v5 lab: copies of a Run, course geometry, forced flow stages.
import { chooseGrid } from "../../render/pixel-grid.mjs";
import { cruiseTempo, forwardView } from "../../side-camera.mjs";
import { FIXED_STEP, FLOW, TEMPO } from "../../sim/constants.mjs";
import { airtime } from "../../sim/physics.mjs";
import { Run } from "../../sim/run.mjs";

export { FIXED_STEP, Run, airtime, cruiseTempo, forwardView };

export const TICKS_PER_SECOND = 60;
export const MS_PER_TICK = 1000 / TICKS_PER_SECOND;

// Reference screens of the lab (device pixel ratios of typical hardware); fixed zoom since phase 1,
// widths from render/pixel-grid.mjs (phase 3: desk 36, land 39.5 units).
export const REFERENCE_SCREENS = Object.freeze({
  desk: Object.freeze({ cssWidth: 1440, cssHeight: 900, devicePixelRatio: 2 }),
  land: Object.freeze({ cssWidth: 844, cssHeight: 390, devicePixelRatio: 3 }),
});
export const VIEW_WIDTHS = Object.freeze(
  Object.fromEntries(
    Object.entries(REFERENCE_SCREENS).map(([name, screen]) => [
      name,
      chooseGrid(screen).unitsWide,
    ]),
  ),
);

// Copy of a run without its event sink; structuredClone keeps shared references (lastRoute).
export function cloneRun(run, onEvent = () => {}) {
  const { onEvent: _sink, ...state } = run;
  const copy = Object.assign(Object.create(Run.prototype), structuredClone(state));
  copy.onEvent = onEvent;
  return copy;
}

export const nearEdge = (surface) => surface.at - surface.length / 2;
export const farEdge = (surface) => surface.at + surface.length / 2;
export const supportOf = (run) =>
  run.support === null ? null : run.surfaceById(run.support);

// The next required surface after `surface`.
export function nextRequired(run, surface) {
  const end = farEdge(surface);
  return (
    run.entities
      .filter((entity) => !entity.optional && nearEdge(entity) >= end - 0.01)
      .sort((a, b) => a.at - b.at)[0] || null
  );
}

export const upperRailOf = (entities, required) =>
  entities.find(
    (entity) =>
      entity.optional && Math.abs(farEdge(entity) - farEdge(required)) < 0.01,
  ) || null;

// Flow values in the middle of each stage; forceFlow pins stage and tempo factor every tick.
export const STAGE_FLOW = Object.freeze([10, 50, 85]);
export function forceFlow(run, stage) {
  run.flow.value = Math.min(STAGE_FLOW[stage], FLOW.max - 1);
  run.flow.special = 0;
  run.flowFactor = TEMPO.flowFactors[stage];
}

// Distance interval of take-off points that land on `target` at the current ground speed.
export function takeoffInterval(run, support, target) {
  const flight = airtime(target.y - support.y);
  if (flight === null) return null;
  const range = run.speed * flight;
  const low = Math.max(nearEdge(support), nearEdge(target) - 0.12 - range);
  const high = Math.min(farEdge(support), farEdge(target) + 0.12 - range);
  return high > low ? { low, high, flight, middle: (low + high) / 2 } : null;
}
