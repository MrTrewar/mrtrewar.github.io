// Rules ride-v5 (spec section 3). Values marked "start value" in the spec are tuned in the lab.
// State-relevant code in sim/ uses only + − × ÷, Math.sqrt and exact helpers (min, max, abs,
// floor, round), so a replay gives the same state in every browser.

export const FIXED_STEP = 1 / 60;
export const RULESET = "ride-v5";
export const COURSE_REVISION = "gap-rule-2";

export const PHYSICS = Object.freeze({
  gravity: 32,
  jumpVelocity: 16.8,
  coyoteTime: 0.12,
  jumpBuffer: 0.15,
  overlap: 0.12,
  deathY: -3.6,
});

// Base tempo per stage (index 0 is the first stage) and the run-in of the first seconds.
// Revised after gate C (2026-11-22): faster start, shorter run-in, bigger steps, smaller flow
// factors because landed tricks now add their own tempo boost (BOOST).
export const TEMPO = Object.freeze({
  stageLength: 520,
  stageGoal: 500,
  stageBase: 13,
  stageStep: 1.5,
  stageMax: 19,
  rampFrom: 10,
  rampSeconds: 2,
  baseRate: 4,
  flowFactors: Object.freeze([1, 1.05, 1.1]),
  flowRate: 0.25,
  grindFactor: 1.03,
  bailFactor: 0.7,
  bailSeconds: 0.8,
  bailRecovery: 0.3,
  // Pushing shakes a bail off this many times faster (a bail before a push gap stays survivable).
  bailPushRecovery: 3,
  // Floor of push × bail: braking during a bail never drops below half the tempo.
  minFactor: 0.5,
});

// Push (forward) and brake: a factor on the tempo, changed with inertia. Since gate C three times
// the old range and four times the rate; in the air the key held through the take-off keeps acting
// for airSeconds, then the factor stays (keys pressed only in the air are trick modifiers).
export const PUSH = Object.freeze({
  min: 0.5,
  max: 1.45,
  rate: 3.5,
  airSeconds: 0.25,
});

// Tempo boost of a landed trick, added to the tempo factor; it fades and braking removes it.
export const BOOST = Object.freeze({
  perfect: 0.08,
  clean: 0.05,
  sketchy: 0.02,
  max: 0.08,
  decayPerSecond: 0.03,
  brakeDecayPerSecond: 0.6,
});

export const TRICK = Object.freeze({
  flipSeconds: 0.32,
  spinHalfSeconds: 0.26,
  spinDelay: 0.12,
  spinSnapRate: 5,
  grabPoseSeconds: 0.1,
  grabPointsFrom: 0.25,
  flipPoints: Object.freeze([100, 150, 200]),
  spinPoints: 100,
  spinPointsLate: 150,
  spinLateFromHalf: 3,
  grabPointsPerSecond: 150,
  switchBonus: 50,
  specialFactor: 2,
});

export const LANDING = Object.freeze({
  boardSafe: 20,
  bodySafe: 30,
  sketchy: 60,
  grabRelease: 0.12,
  perfectRelease: 0.2,
  perfectBonus: 0.5,
});

export const GRIND = Object.freeze({
  entryPoints: 100,
  pointsPerSecond: 70,
  upperFactor: 1.5,
  // Above the decay of the bar (FLOW.decayPerSecond), so a grind still fills it.
  flowPerSecond: 9,
  endWarning: 0.6,
});

export const COMBO = Object.freeze({
  maxLinks: 12,
  ringSeconds: 1,
  repeatShares: Object.freeze([1, 0.75, 0.5, 0.25]),
  bankFlowLinks: 3,
});

export const FLOW = Object.freeze({
  max: 100,
  flowAt: 34,
  fireAt: 67,
  decayPerSecond: 5,
  perfect: 18,
  clean: 10,
  sketchy: -15,
  bail: -45,
  bankBonus: 12,
  specialSeconds: 8,
  afterSpecial: 60,
});

export const ACTIONS = Object.freeze(["push", "brake", "jump", "flip", "grab"]);
