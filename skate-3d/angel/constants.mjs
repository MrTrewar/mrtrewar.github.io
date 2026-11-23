// Values of the angel section (spec 16). Lengths in world units (16 game pixels each), times in
// seconds, speeds per second. Marked "Startwert" in the spec; the angel lab tunes them. The enemy
// kinds live in kinds.mjs (round 2 of 2026-11-23).
export { ENEMIES, SHOT_KINDS } from "./kinds.mjs";

export const ANGEL_STEP = 1 / 60;
export const ANGEL_RULESET = "angel-v2";

// Field: a column at most 0.8 × its height wide; speeds scale with height / 30 (spec 16.5).
export const FIELD = Object.freeze({
  referenceHeight: 30,
  minHeight: 24,
  minWidth: 18,
  columnRatio: 0.8,
});

export const PLAYER = Object.freeze({
  speed: 14,
  touchSpeed: 40,
  radius: 0.35,
  // Distances to the field edges (the figure with its arms stays inside).
  side: 1.6,
  bottom: 1.4,
  top: 3.5,
  // Start height as a share of the field height.
  start: 0.18,
  invulnerable: 1.5,
});

// Automatic fire: feathers of light from both hands. Faster fire and more barrels only come
// from power-ups since round 2 (round 1 raised them with the time).
export const FIRE = Object.freeze({
  speed: 34,
  radius: 0.22,
  // Shots leave from the hands, a little above the chest.
  hands: 0.55,
  muzzle: 0.9,
});

// Power-ups (user, 2026-11-23). Levels 0 … 3 of rate and spread; a level falls back one step
// after `levelTime` without a new pickup of its kind. Spread: sideways speeds of the extra pairs.
export const POWER = Object.freeze({
  rateIntervals: Object.freeze([0.15, 0.12, 0.095, 0.075]),
  spreadShots: Object.freeze([2, 4, 6, 8]),
  spreadVx: Object.freeze([4, 9, 15]),
  levelTime: 12,
  shieldGrace: 1,
  reach: 1.1,
  fall: 3.2,
  // Drop chance of a regular kill by the enemy's hit points; big enemies always drop.
  toughChance: 0.12,
  toughFrom: 4,
  lightChance: 0.035,
  // At level 3, another pickup of the kind is worth these points instead.
  bonus: 100,
});

export const ENEMY_SHOT = Object.freeze({
  speed: 9,
  minDistance: 6,
  // Fan of three from 40 s: ±0.25 rad (cosine and sine as numbers, no trigonometry in state code).
  fanFrom: 40,
  fanCos: 0.9689124217106447,
  fanSin: 0.24740395925452294,
});

export const SPAWN = Object.freeze({
  first: 0.6,
  startInterval: 1.05,
  intervalDrop: 0.011,
  minInterval: 0.32,
  // Taller fields than this get denser waves in proportion (portrait is not easier).
  denseFrom: 32,
  paceTime: 100,
  maxPaceGain: 0.8,
  shotTime: 120,
  maxShotGain: 0.5,
  // Enemies enter this far above the top edge.
  entry: 2,
  // Enemies leave once they are this far below the bottom edge.
  exit: 2,
});

// Highlights: a big enemy of the world at fixed times; the regular waves thin out meanwhile.
export const BIG = Object.freeze({ first: 16, every: 22, calm: 7, slow: 1.7 });

export const CHAIN = Object.freeze({ window: 1.2, step: 8, max: 3 });

// Flight height shown in metres: climb speed at pace 1.
export const CLIMB = 6;
