// Tempo, push/brake with inertia and the jump arc. Pure functions over plain numbers.
import { BOOST, PHYSICS, PUSH, TEMPO } from "./constants.mjs";

export const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

// Moves value towards target by at most rate × dt.
export const approach = (value, target, step) =>
  value < target
    ? Math.min(target, value + step)
    : Math.max(target, value - step);

// Stage index from the rider position: 0 is the first stage.
export const stageAt = (distance) =>
  Math.floor(Math.max(0, distance) / TEMPO.stageLength);

export const stageBase = (stage) =>
  Math.min(TEMPO.stageMax, TEMPO.stageBase + TEMPO.stageStep * stage);

// Base tempo the run eases towards: the run-in of the first seconds, then the stage tempo.
export function baseTarget(time, distance) {
  const stage = stageBase(stageAt(distance));
  if (time >= TEMPO.rampSeconds) return stage;
  const ramp =
    TEMPO.rampFrom +
    ((TEMPO.stageBase - TEMPO.rampFrom) * time) / TEMPO.rampSeconds;
  return Math.min(stage, ramp);
}

// Expected base tempo at a course position, for the generator (run-in solved exactly).
export function expectedBase(distance) {
  const acceleration = (TEMPO.stageBase - TEMPO.rampFrom) / TEMPO.rampSeconds;
  const rampEnd =
    TEMPO.rampFrom * TEMPO.rampSeconds +
    (acceleration * TEMPO.rampSeconds * TEMPO.rampSeconds) / 2;
  if (distance >= rampEnd) return stageBase(stageAt(distance));
  const speed = Math.sqrt(
    TEMPO.rampFrom * TEMPO.rampFrom + 2 * acceleration * Math.max(0, distance),
  );
  return Math.min(stageBase(stageAt(distance)), speed);
}

// Push factor with inertia. On the ground it follows the keys over the full range; in the air only
// for PUSH.airSeconds after the take-off (a late push or brake still counts), then it stays.
export function nextPush(push, axis, airTime, dt) {
  if (airTime !== null && airTime >= PUSH.airSeconds) return push;
  const target = axis > 0 ? PUSH.max : axis < 0 ? PUSH.min : 1;
  return clamp(approach(push, target, PUSH.rate * dt), PUSH.min, PUSH.max);
}

// Trick boost after a tick: fades slowly, fast while braking.
export const nextBoost = (boost, braking, dt) =>
  approach(
    boost,
    0,
    (braking ? BOOST.brakeDecayPerSecond : BOOST.decayPerSecond) * dt,
  );

// Push and bail together never slow the rider below TEMPO.minFactor of the tempo.
export const pushAndBail = (push, bail) =>
  Math.max(TEMPO.minFactor, push * bail);

// Bail slowdown: bailFactor for bailSeconds, then a short linear recovery.
export function bailFactor(sinceBail) {
  if (sinceBail < TEMPO.bailSeconds) return TEMPO.bailFactor;
  const recovered = (sinceBail - TEMPO.bailSeconds) / TEMPO.bailRecovery;
  if (recovered >= 1) return 1;
  return TEMPO.bailFactor + (1 - TEMPO.bailFactor) * recovered;
}

// Flight time of a full jump that lands `rise` higher (negative: lower); null if out of reach.
export function airtime(rise = 0) {
  const velocity = PHYSICS.jumpVelocity;
  const discriminant = velocity * velocity - 2 * PHYSICS.gravity * rise;
  if (discriminant < 0) return null;
  return (velocity + Math.sqrt(discriminant)) / PHYSICS.gravity;
}

// Horizontal reach of a full jump at a constant speed.
export const flightRange = (speed, rise = 0) => speed * (airtime(rise) ?? 0);

// Time to fall a height from rest (rolling off an edge).
export const fallTime = (height) =>
  Math.sqrt((2 * Math.max(0, height)) / PHYSICS.gravity);
