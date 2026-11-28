// Waves of the angel section (spec 16.5, round 2): the world of the crash picks the mix of
// kinds, the gaps between waves shrink and enemies speed up with the time since the shooter
// started, later waves come in pairs, and a big enemy of the world arrives at fixed times as a
// highlight (the regular waves thin out meanwhile). Depends only on the time, the field and the
// run's random numbers.
import { BIG, ENEMIES, SPAWN } from "./constants.mjs";
import * as W from "./waves.mjs";

export const waveInterval = (time, height = SPAWN.denseFrom) => {
  const base = Math.max(
    SPAWN.minInterval,
    SPAWN.startInterval - SPAWN.intervalDrop * time,
  );
  return height > SPAWN.denseFrom ? (base * SPAWN.denseFrom) / height : base;
};

export const enemyPace = (time) =>
  1 + Math.min(SPAWN.maxPaceGain, time / SPAWN.paceTime);

export const shotPace = (time) =>
  1 + Math.min(SPAWN.maxShotGain, time / SPAWN.shotTime);

const from = (start, weight) => (time) => (time >= start ? weight : 0);

const SHARED = [
  { build: W.blocks, weight: from(0, 1.2) },
  { build: W.ghosts, weight: from(22, 1.1) },
];

// Per world (0 jungle, 1 neon, 2 dunes): regular waves with their weights over time.
const MIX = Object.freeze([
  [
    { build: W.knotRow, weight: from(0, 2.4) },
    { build: W.knotColumn, weight: from(0, 2) },
    { build: W.snakes, weight: from(2, 3) },
    { build: W.toucans, weight: from(3, 3) },
    { build: W.idols, weight: from(4, 3) },
    ...SHARED,
  ],
  [
    { build: W.drones, weight: from(0, 2.8) },
    { build: W.scooters, weight: from(3.5, 1.45) },
    { build: W.foodtrucks, weight: from(10, 1.4) },
    { build: W.subways, weight: from(12, 1.3) },
    ...SHARED,
  ],
  [
    { build: W.scarabs, weight: from(0, 3.4) },
    { build: W.rockets, weight: from(5, 1.5) },
    { build: W.obelisks, weight: from(10, 1.8) },
    ...SHARED,
  ],
]);

// Share of waves that bring a second group at once, growing from 55 s.
const pairShare = (time) => Math.min(0.6, Math.max(0, (time - 55) / 70));

function oneWave(time, random, field, world) {
  const mix = MIX[world] ?? MIX[0];
  const weights = mix.map((wave) => wave.weight(time));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let pick = random() * total;
  for (let index = 0; index < mix.length; index++) {
    pick -= weights[index];
    if (pick < 0) return mix[index].build(time, random, field);
  }
  return mix[0].build(time, random, field);
}

// One wave: a list of { kind, x, y, options } outside the field (mostly above its top edge).
export function pickWave(time, random, field, world = 0) {
  const first = oneWave(time, random, field, world);
  if (random() >= pairShare(time)) return first;
  return [...first, ...oneWave(time, random, field, world)];
}

// Big kinds per world; the dunes alternate between the laser pyramid and the sphinx.
export const BIG_KINDS = Object.freeze([
  Object.freeze(["monkey"]),
  Object.freeze(["robot"]),
  Object.freeze(["pyramid", "sphinx"]),
]);

export const bigTime = (index) => BIG.first + BIG.every * index;

export const calmFactor = (time) =>
  time >= BIG.first && (time - BIG.first) % BIG.every < BIG.calm ? BIG.slow : 1;

export function bigWave(index, random, field, world = 0) {
  const kinds = BIG_KINDS[world] ?? BIG_KINDS[0];
  const kind = kinds[index % kinds.length];
  const spec = ENEMIES[kind];
  const limit = field.width / 2 - 1.5 - spec.halfWidth;
  return {
    kind,
    x: (random() * 2 - 1) * Math.max(0, limit),
    y: field.height + SPAWN.entry + spec.halfHeight,
    options: {},
  };
}
