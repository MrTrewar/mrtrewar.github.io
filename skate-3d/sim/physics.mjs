// Tempo, push/brake with inertia and the jump arc. Pure functions over plain numbers.
import { AIR, BOOST, PHYSICS, PUSH, TEMPO } from "./constants.mjs";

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

// Expected base tempo at a course position, for the generator (run-in solved exactly). `scale` is
// the assist factor of the run (sim/run.mjs tempoScale): every tempo and the run-in scale with it.
export function expectedBase(distance, scale = 1) {
  const acceleration =
    ((TEMPO.stageBase - TEMPO.rampFrom) * scale) / TEMPO.rampSeconds;
  const from = TEMPO.rampFrom * scale;
  const rampEnd =
    from * TEMPO.rampSeconds +
    (acceleration * TEMPO.rampSeconds * TEMPO.rampSeconds) / 2;
  const stage = stageBase(stageAt(distance)) * scale;
  if (distance >= rampEnd) return stage;
  const speed = Math.sqrt(from * from + 2 * acceleration * Math.max(0, distance));
  return Math.min(stage, speed);
}

// Push factor with inertia on the ground: follows the keys over the full range.
export function nextPush(push, axis, dt) {
  const target = axis > 0 ? PUSH.max : axis < 0 ? PUSH.min : 1;
  return clamp(approach(push, target, PUSH.rate * dt), PUSH.min, PUSH.max);
}

// Air control in a jump: the factor moves by at most AIR.span around its take-off value `launch`
// at AIR.rate and returns there without a key.
export const airPush = (push, axis, launch, dt) =>
  approach(push, launch + axis * AIR.span, AIR.rate * dt);

// Trick boost after a tick: fades slowly, fast while braking.
export const nextBoost = (boost, braking, dt) =>
  approach(
    boost,
    0,
    (braking ? BOOST.brakeDecayPerSecond : BOOST.decayPerSecond) * dt,
  );

// A bail on top of push or brake never slows the rider below TEMPO.minFactor of the tempo (air
// control may go lower on its own: a braked jump with A held).
export const pushAndBail = (push, bail) =>
  Math.max(Math.min(push, TEMPO.minFactor), push * bail);

// Bail slowdown: bailFactor for bailSeconds, then a short linear recovery.
export function bailFactor(sinceBail) {
  if (sinceBail < TEMPO.bailSeconds) return TEMPO.bailFactor;
  const recovered = (sinceBail - TEMPO.bailSeconds) / TEMPO.bailRecovery;
  if (recovered >= 1) return 1;
  return TEMPO.bailFactor + (1 - TEMPO.bailFactor) * recovered;
}

// Flight time of a full jump that lands `rise` higher (negative: lower); null if out of reach.
// `lift`: take-off from a kicker or mushroom (sim/surfaces.mjs launchFactor).
export function airtime(rise = 0, lift = 0) {
  const velocity = PHYSICS.jumpVelocity * (1 + lift);
  const discriminant = velocity * velocity - 2 * PHYSICS.gravity * rise;
  if (discriminant < 0) return null;
  return (velocity + Math.sqrt(discriminant)) / PHYSICS.gravity;
}

// Horizontal reach of a full jump at a constant speed.
export const flightRange = (speed, rise = 0, lift = 0) =>
  speed * (airtime(rise, lift) ?? 0);

// Time to fall a height from rest (rolling off an edge).
export const fallTime = (height) =>
  Math.sqrt((2 * Math.max(0, height)) / PHYSICS.gravity);
