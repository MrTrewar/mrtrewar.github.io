// Values of the angel section (spec 16). Lengths in world units (16 game pixels each), times in
// seconds, speeds per second. Marked "Startwert" in the spec; the angel lab tunes them. The enemy
// kinds live in kinds.mjs (round 2 of 2026-11-23).
export { ENEMIES, SHOT_KINDS } from "./kinds.mjs";

export const ANGEL_STEP = 1 / 60;
export const ANGEL_RULESET = "angel-v3";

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

// Power-ups (user, 2026-11-23 and 2026-11-28). Levels 0 … 3 of rate and spread; a level falls
// back one step after `levelTime` without a new pickup of its kind. Spread: sideways speeds of
// the extra pairs. Shields stack; the timed kinds run `time` seconds from the last pickup.
export const POWER = Object.freeze({
  rateIntervals: Object.freeze([0.15, 0.12, 0.095, 0.075]),
  spreadShots: Object.freeze([2, 4, 6, 8]),
  spreadVx: Object.freeze([4, 9, 15]),
  levelTime: 12,
  shieldMax: 3,
  shieldGrace: 1,
  reach: 1.4,
  fall: 3.2,
  // At the top level, another pickup of the kind is worth these points instead.
  bonus: 100,
  time: Object.freeze({ pierce: 8, homing: 8, slow: 5, double: 10, wing: 14 }),
  // Wingmen fly this far beside and below the angel's chest and add one feather each.
  wingMax: 2,
  wingSide: 2.1,
  wingBelow: 0.5,
  // Homing feathers turn towards the nearest enemy ahead: share of the way per second.
  homingTurn: 9,
  slowFactor: 0.5,
  shockDamage: 8,
  doubleFactor: 2,
});

// When power-ups drop (user, 2026-11-28: earlier and clearly more). A clock arms the next kill:
// `first` seconds into the section, then `gaps` seconds after each drop (the last gap repeats).
// If nothing is shot down within `force` seconds, a gift falls from the top by itself. Kills
// before the clock is due drop by chance; big enemies always drop. `weights`: share of each kind;
// a kind at its top level only counts `fullWeight`, a full shield stack never drops.
export const DROPS = Object.freeze({
  first: 2.2,
  gaps: Object.freeze([4.5, 6]),
  force: 1.8,
  toughFrom: 4,
  toughChance: 0.03,
  lightChance: 0.008,
  bigShield: 0.5,
  fullWeight: 4,
  weights: Object.freeze({
    rate: 18,
    spread: 18,
    shield: 18,
    wing: 10,
    pierce: 9,
    homing: 9,
    shock: 7,
    double: 6,
    slow: 5,
  }),
  // Gifts enter this far below the top edge; drops stay this far from the side edges.
  giftBelow: 1.5,
  side: 0.9,
});

export const ENEMY_SHOT = Object.freeze({
  speed: 9,
  minDistance: 6,
  // Fan of three from 70 s: ±0.25 rad (cosine and sine as numbers, no trigonometry in state code).
  fanFrom: 70,
  fanCos: 0.9689124217106447,
  fanSin: 0.24740395925452294,
});

export const SPAWN = Object.freeze({
  first: 0.6,
  startInterval: 0.75,
  intervalDrop: 0.005,
  minInterval: 0.3,
  // Taller fields than this get denser waves in proportion (portrait is not easier).
  denseFrom: 36,
  paceTime: 180,
  maxPaceGain: 0.8,
  shotTime: 120,
  maxShotGain: 0.5,
  // Enemies enter this far above the top edge.
  entry: 2,
  // Enemies leave once they are this far below the bottom edge.
  exit: 2,
});

// Highlights: a big enemy of the world at fixed times; the regular waves thin out meanwhile.
export const BIG = Object.freeze({ first: 12, every: 18, calm: 5, slow: 1.5 });

export const CHAIN = Object.freeze({ window: 1.2, step: 8, max: 3 });

// Flight height shown in metres: climb speed at pace 1.
export const CLIMB = 6;
