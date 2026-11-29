// Shared helpers for the balance measurements. Read-only against the game modules.
import { writeFileSync, mkdirSync } from "node:fs";
import {
  Run,
  FIXED_STEP,
  PHYSICS,
  TRICKS,
  PRO_TRICKS,
  ALL_TRICKS,
  steeringScale,
} from "../../../../../../skate-3d/simulation.mjs";
import {
  LEVELS,
  levelForScore,
} from "../../../../../../skate-3d/levels.mjs";
import {
  sideCameraWidth,
  sideCameraCenter,
} from "../../../../../../skate-3d/side-camera.mjs";
import { planJump } from "../../../../../../skate-3d/tools/course-driver.mjs";

export {
  Run,
  FIXED_STEP,
  PHYSICS,
  TRICKS,
  PRO_TRICKS,
  ALL_TRICKS,
  steeringScale,
  LEVELS,
  levelForScore,
  sideCameraWidth,
  sideCameraCenter,
  planJump,
};

export const OUT_DIR = new URL("./ergebnisse", import.meta.url).pathname;
export const TICKS_PER_SECOND = 60;
export const MS_PER_TICK = 1000 / TICKS_PER_SECOND;

// Sequential small seeds give nearly identical first LCG outputs, so spread them (same trick as precision-lines.test.mjs).
export const dispersedSeeds = (count) =>
  Array.from(
    { length: count },
    (_, index) => Math.imul(index + 1, 0x9e3779b9) >>> 0,
  );

export function writeOutput(name, data) {
  mkdirSync(OUT_DIR, { recursive: true });
  const path = `${OUT_DIR}/${name}`;
  writeFileSync(path, typeof data === "string" ? data : JSON.stringify(data));
  return path;
}

export function quantile(values, fraction) {
  if (!values.length) return NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const position = (sorted.length - 1) * fraction;
  const lower = Math.floor(position),
    upper = Math.ceil(position);
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (position - lower);
}
export const mean = (values) =>
  values.length
    ? values.reduce((sum, value) => sum + value, 0) / values.length
    : NaN;
export function summarize(values) {
  return {
    n: values.length,
    p10: quantile(values, 0.1),
    p50: quantile(values, 0.5),
    p90: quantile(values, 0.9),
    mean: mean(values),
    min: Math.min(...values),
    max: Math.max(...values),
  };
}
export const round = (value, digits = 0) =>
  Number.isFinite(value) ? Number(value.toFixed(digits)) : value;
export function formatSummary(values, digits = 0) {
  if (!values.length) return "-";
  const stats = summarize(values);
  return `${round(stats.p50, digits)} (${round(stats.p10, digits)}-${round(stats.p90, digits)})`;
}

export const SPEED_BANDS = Object.freeze([
  { label: "8.5-15", low: 8.5, high: 15 },
  { label: "15-22", low: 15, high: 22 },
  { label: "22-30", low: 22, high: 30 },
  { label: "30-36", low: 30, high: 36.0001 },
]);
export const CAP_BAND = Object.freeze({
  label: "=36 (cap only)",
  low: 35.9999,
  high: 36.0001,
});
export const bandOf = (speed) =>
  SPEED_BANDS.find((band) => speed >= band.low && speed < band.high)?.label ??
  "out-of-range";
export const isCapSpeed = (speed) => speed >= CAP_BAND.low;

export function markdownTable(headers, rows) {
  const line = (cells) => `| ${cells.join(" | ")} |`;
  return [
    line(headers),
    line(headers.map(() => "---")),
    ...rows.map(line),
  ].join("\n");
}

// Copy a Run without its event sink or any instrumentation wrappers, so look-ahead never leaks into ledgers.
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

// The next required surface after `surface`, and the optional upper rail that shares its far end (if any).
export function nextRequired(run, surface) {
  const end = farEdge(surface);
  return (
    run.entities
      .filter((entity) => !entity.optional && nearEdge(entity) >= end - 0.01)
      .sort((a, b) => a.at - b.at)[0] || null
  );
}
export function upperRailOf(run, required) {
  return (
    run.entities.find(
      (entity) =>
        entity.optional && Math.abs(farEdge(entity) - farEdge(required)) < 0.01,
    ) || null
  );
}
export function requiredUnder(run, optionalRail) {
  return (
    run.entities.find(
      (entity) =>
        !entity.optional &&
        Math.abs(farEdge(entity) - farEdge(optionalRail)) < 0.01,
    ) || null
  );
}

// How many ticks until the rider touches down if no further input changes (null when it does not land in time).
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

export function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}
export function gaussianSource(seed) {
  const uniform = mulberry32(seed);
  return () =>
    Math.sqrt(-2 * Math.log(1 - uniform())) * Math.cos(2 * Math.PI * uniform());
}

// Speed and distance are pure functions of time in this game; replicate the tick integration exactly.
export function buildTimeline(tickCount) {
  const speed = new Float64Array(tickCount + 1),
    distance = new Float64Array(tickCount + 1);
  speed[0] = PHYSICS.baseSpeed;
  let time = 0,
    travelled = 0;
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
