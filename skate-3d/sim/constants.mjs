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
// the old range; since the second showing of gate C (2026-11-22) rate 3.5 → 5 per second (full
// push after 0.09 s, full brake after 0.1 s), and the factor shows as the rider's own speed in the
// frame (FRAME). In the air AIR applies instead of the ground rate.
export const PUSH = Object.freeze({
  min: 0.5,
  max: 1.45,
  rate: 5,
});

// Air control (since gate C, second showing): in a jump A/D move the push factor by at most
// `span` around its value at the take-off, at `rate` per second, and it returns there once the key
// is released. A third of the ground effect: a full correction moves a flight by about 1.9 m at
// 13 m/s (a ground push about 6 m). Rolling off an edge without a jump keeps the factor. Push gaps
// and brake spans count the full correction (sim/obstacles.mjs), so air control alone never
// clears them.
export const AIR = Object.freeze({
  span: 0.15,
  rate: 1,
});

// Rider in the frame (spec 5, since gate C, second showing). The camera travels with the travel
// tempo (stage base × flow × trick boost × grind, no push, no bail); the rider with his own ground
// speed, so A/D move him visibly. A spring pulls the camera after him (`follow` per second, from
// `followSlow` at anchor.slowTempo to `followFast` at anchor.fastTempo, so at Fire he stays near
// his resting point and keeps the preview), soft walls at `behind` and `ahead` of the frame width
// (reference `width`: the narrowest landscape view, render/pixel-grid.mjs VIEW_RANGE.min) catch
// him in the last `soft` share of the way with `edgeRate`. Resting point: `anchor` by tempo
// (moved here from side-camera.mjs). The frame is drawn only; nothing in the physics reads it.
export const FRAME = Object.freeze({
  anchor: Object.freeze({
    slow: 0.3,
    fast: 0.15,
    slowTempo: 13,
    fastTempo: 20.9,
  }),
  width: 34,
  behind: 0.1,
  ahead: 0.65,
  soft: 0.3,
  edgeRate: 6,
  followSlow: 0.8,
  followFast: 2.4,
});

// Tempo boost of a landed trick, added to the tempo factor; it fades and braking removes it.
// Phase 5 part 2 (2026-11-22): decay 3 → 1.2 %/s. The chunk course has one jump every ~2.7 s
// (gate C: ~1.8 s), so at 3 %/s a CLEAN boost was gone before the next take-off (mean 1.3 %).
export const BOOST = Object.freeze({
  perfect: 0.08,
  clean: 0.05,
  sketchy: 0.02,
  max: 0.08,
  decayPerSecond: 0.012,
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

// Phase 5 part 2 (2026-11-22): CLEAN 10 → 16, PERFECT 18 → 28. With the chunk course a trick
// rider lands ~0.36 tricks/s (gate C: 0.54) and grinds a third as often, so +10 per landing stayed
// below the decay of 5/s: Cruise 82 % of the time, SPECIAL almost never. The decay stays (gate C:
// "Flow fällt schneller"); without tricks the bar still empties in 20 s.
export const FLOW = Object.freeze({
  max: 100,
  flowAt: 34,
  fireAt: 67,
  decayPerSecond: 5,
  perfect: 28,
  clean: 16,
  sketchy: -15,
  bail: -45,
  bankBonus: 12,
  specialSeconds: 8,
  afterSpecial: 60,
});

export const ACTIONS = Object.freeze(["push", "brake", "jump", "flip", "grab"]);

// Course blocks of phase 5 (spec 4.1). Slopes carry a start height `y` and an end height `endY`;
// the rider follows the height and a jump from a surface multiplies the take-off speed by
// 1 + lift (kicker: 35 % more flight time). A mushroom bounces at once with its lift. A crumbling
// plate falls `crumbleSeconds` after the first touch. A moving roof drifts with `moverShare` of
// the rider's tempo (drawn only; the simulation uses its footprint, sim/surfaces.mjs). Low
// obstacles bail on contact; clearing one adds a "gap" link. Beats and the cassette are collected
// within `pickRadius` of the rider's middle (`beatHeight` above his feet). `groundStep`: the
// largest height step the rider rolls over from one surface onto the next without jumping.
export const BLOCKS = Object.freeze({
  kickerLift: 0.35,
  mushroomLift: 0.45,
  crumbleSeconds: 0.5,
  slopeFlow: 8,
  moverShare: 0.3,
  gapPoints: 75,
  beatPoints: 10,
  cassettePoints: 250,
  beatHeight: 1.1,
  pickRadius: 1.1,
  groundStep: 0.3,
});
