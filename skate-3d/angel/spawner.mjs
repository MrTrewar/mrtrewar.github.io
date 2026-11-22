// Waves of the angel section (spec 16.5): which enemies come, where and how often. The gaps
// between waves shrink and the enemies speed up with the time since the shooter started; stone
// idols join at 10 s, dark ghosts at 22 s. Depends only on the time and the run's random numbers.
import { ENEMIES, ENEMY_SHOT, SPAWN } from "./constants.mjs";

export const waveInterval = (time) =>
  Math.max(SPAWN.minInterval, SPAWN.startInterval - SPAWN.intervalDrop * time);

export const enemyPace = (time) =>
  1 + Math.min(SPAWN.maxPaceGain, time / SPAWN.paceTime);

export const shotPace = (time) =>
  1 + Math.min(SPAWN.maxShotGain, time / SPAWN.shotTime);

// A position within ±limit, never closer than one unit to the edge.
const across = (random, limit) => (random() * 2 - 1) * Math.max(0, limit);

function knotRow(time, random, { width, height }) {
  const count = 3 + Math.floor(random() * 3);
  const weave = 1.2;
  const spacing = 2.4;
  const half = ((count - 1) * spacing) / 2;
  const center = across(random, width / 2 - 1 - weave - half);
  return Array.from({ length: count }, (_, index) => ({
    kind: "knot",
    x: center - half + index * spacing,
    y: height + SPAWN.entry,
    options: { weave, phase: index * 0.08 },
  }));
}

function knotColumn(time, random, { width, height }) {
  const weave = ENEMIES.knot.weave;
  const x = across(random, width / 2 - 1 - weave - ENEMIES.knot.radius);
  return Array.from({ length: 4 }, (_, index) => ({
    kind: "knot",
    x,
    y: height + SPAWN.entry + index * 2.2,
    options: { phase: index * 0.12 },
  }));
}

function blocks(time, random, { width, height }) {
  const count = time >= 30 && random() < 0.5 ? 2 : 1;
  const limit = width / 2 - 1 - ENEMIES.block.halfWidth;
  return Array.from({ length: count }, (_, index) => ({
    kind: "block",
    x: across(random, limit),
    y: height + SPAWN.entry + ENEMIES.block.halfHeight + index * 3.5,
    options: {},
  }));
}

function idols(time, random, { width, height }) {
  const count = time >= ENEMY_SHOT.fanFrom + 5 && random() < 0.4 ? 2 : 1;
  const limit = width / 2 - 1 - ENEMIES.idol.halfWidth;
  const [low, high] = ENEMIES.idol.hover;
  return Array.from({ length: count }, (_, index) => ({
    kind: "idol",
    x: across(random, limit),
    y: height + SPAWN.entry + ENEMIES.idol.halfHeight + index * 3,
    options: { hover: low + (high - low) * random() },
  }));
}

function ghosts(time, random, { width, height }) {
  const offset = width / 4;
  return [-1, 1].map((side) => ({
    kind: "ghost",
    x: side * offset + across(random, Math.min(1.5, width / 2 - 1 - offset)),
    y: height + SPAWN.entry + (side > 0 ? 1.5 : 0),
    options: {},
  }));
}

const WAVES = Object.freeze([
  { build: knotRow, weight: () => 3 },
  { build: knotColumn, weight: () => 2 },
  { build: blocks, weight: () => 2 },
  { build: idols, weight: (time) => (time >= SPAWN.idolFrom ? 2.5 : 0) },
  { build: ghosts, weight: (time) => (time >= SPAWN.ghostFrom ? 2 : 0) },
]);

// One wave: a list of { kind, x, y, options } above the top edge of the field.
export function pickWave(time, random, field) {
  const weights = WAVES.map((wave) => wave.weight(time));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let pick = random() * total;
  for (let index = 0; index < WAVES.length; index++) {
    pick -= weights[index];
    if (pick < 0) return WAVES[index].build(time, random, field);
  }
  return WAVES[0].build(time, random, field);
}
