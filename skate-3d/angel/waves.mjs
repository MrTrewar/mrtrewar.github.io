// Wave builders of the angel section: where a group of one kind enters. Each returns a list of
// { kind, x, y, options }. `field` is the run (width, height and the angel's x, y): rockets rise
// in the angel's column and subway cars run through its lane, both after a warning. Builders draw
// a fixed number of random numbers, so the waves never depend on how the angel plays.
import { ENEMIES, SPAWN } from "./constants.mjs";

// A position within ±limit.
const across = (random, limit) => (random() * 2 - 1) * Math.max(0, limit);
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const top = (field, kind, extra = 0) =>
  field.height +
  SPAWN.entry +
  (ENEMIES[kind].halfHeight ?? ENEMIES[kind].radius) +
  extra;
const inside = (field, kind, margin = 1) =>
  field.width / 2 - margin - (ENEMIES[kind].halfWidth ?? ENEMIES[kind].radius);
// Crossers start just outside their edge (1 right, −1 left).
const edge = (field, kind, side) =>
  side * (field.width / 2 + ENEMIES[kind].halfWidth + 0.5);
const many = (count, make) =>
  Array.from({ length: count }, (_, index) => make(index));
const growing = (time, from, every, most) =>
  1 + Math.min(most - 1, Math.max(0, Math.floor((time - from) / every)));

export function knotRow(time, random, field) {
  const count = 3 + Math.floor(random() * 3);
  const weave = 1.2;
  const spacing = 2.4;
  const half = ((count - 1) * spacing) / 2;
  const center = across(random, inside(field, "knot") - weave - half);
  return many(count, (index) => ({
    kind: "knot",
    x: center - half + index * spacing,
    y: top(field, "knot"),
    options: { weave, phase: index * 0.08 },
  }));
}

export function knotColumn(time, random, field) {
  const x = across(random, inside(field, "knot") - ENEMIES.knot.weave);
  return many(4, (index) => ({
    kind: "knot",
    x,
    y: top(field, "knot", index * 2.2),
    options: { phase: index * 0.12 },
  }));
}

export function blocks(time, random, field) {
  const count = time >= 30 && random() < 0.5 ? 2 : 1;
  return many(count, (index) => ({
    kind: "block",
    x: across(random, inside(field, "block")),
    y: top(field, "block", index * 3.5),
    options: {},
  }));
}

export function idols(time, random, field) {
  const count = time >= 45 && random() < 0.4 ? 2 : 1;
  const [low, high] = ENEMIES.idol.hover;
  return many(count, (index) => ({
    kind: "idol",
    x: across(random, inside(field, "idol")),
    y: top(field, "idol", index * 3),
    options: { hover: low + (high - low) * random() },
  }));
}

export function ghosts(time, random, field) {
  const offset = field.width / 4;
  return [-1, 1].map((side) => ({
    kind: "ghost",
    x:
      side * offset +
      across(random, Math.min(1.5, field.width / 2 - 1 - offset)),
    y: top(field, "ghost", side > 0 ? 1.5 : 0),
    options: {},
  }));
}

export function toucans(time, random, field) {
  return many(growing(time, 10, 30, 3), (index) => ({
    kind: "toucan",
    x: across(random, inside(field, "toucan")),
    y: top(field, "toucan", index * 2.5),
    options: {},
  }));
}

export function snakes(time, random, field) {
  const [low, high] = ENEMIES.snake.hang;
  return many(growing(time, 20, 35, 2), (index) => ({
    kind: "snake",
    x: across(random, inside(field, "snake") - ENEMIES.snake.weave),
    y: top(field, "snake", index * 1.5),
    options: { hang: low + (high - low) * random() },
  }));
}

export function scarabs(time, random, field) {
  const count = Math.min(9, 5 + Math.floor(time / 25));
  const x = across(random, inside(field, "scarab") - ENEMIES.scarab.weave);
  return many(count, (index) => ({
    kind: "scarab",
    x,
    y: top(field, "scarab", index * 1.1),
    options: { phase: index * 0.11 },
  }));
}

export function obelisks(time, random, field) {
  const [low, high] = ENEMIES.obelisk.hover;
  return many(time >= 45 && random() < 0.5 ? 2 : 1, (index) => ({
    kind: "obelisk",
    x: across(random, inside(field, "obelisk")),
    y: top(field, "obelisk", index * 3),
    options: { hover: low + (high - low) * random() },
  }));
}

// The first rocket rises in the angel's column, later ones beside it.
export function rockets(time, random, field) {
  const limit = inside(field, "rocket");
  return many(growing(time, 8, 30, 3), (index) => ({
    kind: "rocket",
    x: index === 0 ? clamp(field.x, -limit, limit) : across(random, limit),
    y: -2,
    options: {},
  }));
}

export function drones(time, random, field) {
  const [low, high] = ENEMIES.drone.hover;
  return many(growing(time, 0, 40, 3), (index) => ({
    kind: "drone",
    x: across(random, inside(field, "drone") - 1.2),
    y: top(field, "drone", index * 1.8),
    options: { hover: low + (high - low) * random() },
  }));
}

// Scooter riders cross near the angel's height, from the side with more room ahead.
export function scooters(time, random, field) {
  const [low, high] = ENEMIES.scooter.lane;
  const lane = clamp(
    field.y + (random() - 0.5) * 5,
    low * field.height,
    high * field.height,
  );
  const side = random() < 0.5 ? -1 : 1;
  const count = time >= 55 ? 2 : 1;
  return many(count, (index) => ({
    kind: "scooter",
    x: edge(field, "scooter", index ? -side : side),
    y: clamp(lane + index * 3.2, low * field.height, high * field.height + 3),
    options: { side: index ? -side : side },
  }));
}

export function foodtrucks(time, random, field) {
  return [
    {
      kind: "foodtruck",
      x: across(random, inside(field, "foodtruck")),
      y: top(field, "foodtruck"),
      options: { hover: 0.72 + 0.12 * random() },
    },
  ];
}

// A subway car runs through the angel's lane after its warning band.
export function subways(time, random, field) {
  const lane = clamp(field.y, 2, field.height * 0.6);
  const side = random() < 0.5 ? -1 : 1;
  return [
    { kind: "subway", x: edge(field, "subway", side), y: lane, options: { side } },
  ];
}
