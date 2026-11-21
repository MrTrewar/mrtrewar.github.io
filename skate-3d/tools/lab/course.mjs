// Read-only helpers around the game simulation: copies of a Run, course geometry, timelines.
import {
  Run,
  FIXED_STEP,
  PHYSICS,
  TRICKS,
  PRO_TRICKS,
  ALL_TRICKS,
} from "../../simulation.mjs";
import { chooseGrid } from "../../render/pixel-grid.mjs";
import { RIDER_ANCHOR } from "../../side-camera.mjs";
import { planJump } from "../course-driver.mjs";

export {
  Run,
  FIXED_STEP,
  PHYSICS,
  TRICKS,
  PRO_TRICKS,
  ALL_TRICKS,
  RIDER_ANCHOR,
  planJump,
};

// Reference screens of the lab (device pixel ratios of typical hardware); fixed zoom since phase 1.
export const REFERENCE_SCREENS = Object.freeze({
  desk: Object.freeze({ cssWidth: 1440, cssHeight: 900, devicePixelRatio: 2 }),
  land: Object.freeze({ cssWidth: 844, cssHeight: 390, devicePixelRatio: 3 }),
  phone: Object.freeze({ cssWidth: 390, cssHeight: 844, devicePixelRatio: 3 }),
});
export const VIEW_WIDTHS = Object.freeze(Object.fromEntries(Object.entries(REFERENCE_SCREENS).map(([name, screen]) => [name, chooseGrid(screen).unitsWide])));
export { chooseGrid };

export const TICKS_PER_SECOND = 60;
export const MS_PER_TICK = 1000 / TICKS_PER_SECOND;

export const SPEED_BANDS = Object.freeze([
  Object.freeze({ label: "8.5-15", low: 8.5, high: 15 }),
  Object.freeze({ label: "15-22", low: 15, high: 22 }),
  Object.freeze({ label: "22-30", low: 22, high: 30 }),
  Object.freeze({ label: "30-36", low: 30, high: 36.0001 }),
]);
export const CAP_BAND = Object.freeze({
  label: "=36 (cap only)",
  low: 35.9999,
  high: 36.0001,
});
export const TOP_BAND = SPEED_BANDS.at(-1);
export const bandOf = (speed) =>
  (
    SPEED_BANDS.find((band) => speed >= band.low && speed < band.high) ||
    TOP_BAND
  ).label;
export const isCapSpeed = (speed) => speed >= CAP_BAND.low;

// Copy a Run without its event sink or instrumentation, so look-ahead never leaks into ledgers.
export function cloneRun(run, onEvent = () => {}) {
  const copy = Object.create(Run.prototype);
  for (const key of Object.keys(run)) {
    if (typeof run[key] === "function") continue;
    copy[key] = run[key];
  }
  copy.entities = run.entities.map((entity) => ({ ...entity }));
  copy.stats = { ...run.stats };
  copy.lastRoute = copy.entities.find(
    (entity) => entity.id === run.lastRoute.id,
  ) || { ...run.lastRoute };
  copy.onEvent = onEvent;
  return copy;
}

export const riderPosition = (run) => run.distance + run.x;
export const nearEdge = (surface) => surface.at - surface.length / 2;
export const farEdge = (surface) => surface.at + surface.length / 2;
export const supportOf = (run) =>
  run.entities.find((entity) => entity.id === run.support) || null;
export const recentre = (run) => Math.max(-1, Math.min(1, -run.x * 2));

// The next required surface after `surface`.
export function nextRequired(run, surface) {
  const end = farEdge(surface);
  return (
    run.entities
      .filter((entity) => !entity.optional && nearEdge(entity) >= end - 0.01)
      .sort((a, b) => a.at - b.at)[0] || null
  );
}

// The optional upper rail that shares the far end of a required surface (if any).
export const upperRailOf = (entities, required) =>
  entities.find(
    (entity) =>
      entity.optional && Math.abs(farEdge(entity) - farEdge(required)) < 0.01,
  ) || null;

// Ticks until touchdown with a constant steer axis; null when it does not land in time.
export function ticksUntilLanding(run, maxTicks, axis = 0) {
  const probe = cloneRun(run);
  for (let tickIndex = 1; tickIndex <= maxTicks; tickIndex++) {
    probe.steer(axis);
    probe.tick(FIXED_STEP);
    if (probe.dead) return null;
    if (probe.support !== null) return tickIndex;
  }
  return null;
}

// Speed and distance are pure functions of time in ride-v4; replicate the tick integration exactly.
export function buildTimeline(tickCount) {
  const speed = new Float64Array(tickCount + 1);
  const distance = new Float64Array(tickCount + 1);
  speed[0] = PHYSICS.baseSpeed;
  let time = 0;
  let travelled = 0;
  for (let tickIndex = 1; tickIndex <= tickCount; tickIndex++) {
    time += FIXED_STEP;
    speed[tickIndex] = Math.min(
      PHYSICS.maxSpeed,
      PHYSICS.baseSpeed + time * PHYSICS.acceleration,
    );
    travelled += speed[tickIndex] * FIXED_STEP;
    distance[tickIndex] = travelled;
  }
  return { speed, distance };
}

// Exact replica of the vertical integration in Run.tick: ticks from take-off to touchdown.
export function airtimeTicks(heightDifference) {
  let velocity = PHYSICS.jumpVelocity;
  let height = 0;
  for (let tickIndex = 1; tickIndex < 400; tickIndex++) {
    const previousHeight = height;
    velocity -= PHYSICS.gravity * FIXED_STEP;
    height += velocity * FIXED_STEP;
    if (
      velocity <= 0 &&
      previousHeight >= heightDifference - 0.001 &&
      height <= heightDifference
    )
      return tickIndex;
  }
  return null;
}
