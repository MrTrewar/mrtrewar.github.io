// Values of the angel section (spec 16). Lengths in world units (16 game pixels each), times in
// seconds, speeds per second. Marked "Startwert" in the spec; the angel lab tunes them.
export const ANGEL_STEP = 1 / 60;
export const ANGEL_RULESET = "angel-v1";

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
  // Distances to the field edges (the figure with its wings stays inside).
  side: 1.6,
  bottom: 1.4,
  top: 3.5,
  // Start height as a share of the field height.
  start: 0.18,
  invulnerable: 1.5,
});

export const FIRE = Object.freeze({
  interval: 0.11,
  fastInterval: 0.09,
  speed: 34,
  radius: 0.22,
  // Shots leave from the hands, a little above the chest.
  hands: 0.55,
  muzzle: 0.9,
  spreadAfter: 25,
  fastAfter: 50,
  spreadVx: 5,
});

export const ENEMY_SHOT = Object.freeze({
  speed: 9,
  radius: 0.26,
  minDistance: 6,
  // Fan of three from 40 s: ±0.25 rad (cosine and sine as numbers, no trigonometry in state code).
  fanFrom: 40,
  fanCos: 0.9689124217106447,
  fanSin: 0.24740395925452294,
});

// shape: circle (radius) or box (half width, half height). speed: sinking speed at pace 1.
export const ENEMIES = Object.freeze({
  knot: Object.freeze({
    hp: 1,
    shape: "circle",
    radius: 0.75,
    points: 40,
    speed: 6,
    weave: 2.4,
    period: 2.4,
  }),
  block: Object.freeze({
    hp: 5,
    shape: "box",
    halfWidth: 1.25,
    halfHeight: 1,
    points: 120,
    speed: 5,
  }),
  idol: Object.freeze({
    hp: 8,
    shape: "box",
    halfWidth: 1.1,
    halfHeight: 1.2,
    points: 150,
    speed: 6,
    // Hover line as a share of the field height, chosen per idol between the two values.
    hover: Object.freeze([0.62, 0.8]),
    hold: 4,
    fireSlow: 1.8,
    fireFast: 0.8,
    fireGain: 60,
    firstShot: 0.6,
  }),
  ghost: Object.freeze({
    hp: 2,
    shape: "circle",
    radius: 0.7,
    points: 80,
    speed: 5.5,
    steer: 2.2,
    // Ghosts follow the angel only while they are this far above it.
    above: 2,
  }),
});

export const SPAWN = Object.freeze({
  first: 0.6,
  startInterval: 1.25,
  intervalDrop: 0.012,
  minInterval: 0.38,
  idolFrom: 10,
  ghostFrom: 22,
  paceTime: 100,
  maxPaceGain: 0.8,
  shotTime: 120,
  maxShotGain: 0.5,
  // Enemies enter this far above the top edge.
  entry: 2,
  // Enemies leave once they are this far below the bottom edge.
  exit: 2,
});

export const CHAIN = Object.freeze({ window: 1.2, step: 4, max: 5 });

// Flight height shown in metres: climb speed at pace 1.
export const CLIMB = 6;
