// Enemy shots, power-ups and warning marks of the angel section (round 2 of 2026-11-23). Enemy
// shots are round or food-shaped so they never read like the angel's upward feathers. Power-ups
// are framed tiles with one clear sign each. Marks are unit shapes the actors scale.
import { ShapeBuilder } from "./shape-builder.mjs";

const SHOTS = Object.freeze({
  black: "#1a1024",
  venom: "#9dff6a",
  venomDark: "#2f7a3a",
  banana: "#ffe45c",
  bananaDark: "#c9a020",
  stone: "#b8b4d8",
  stoneDark: "#5f5a80",
  sand: "#f0dc9a",
  sandDark: "#a8864a",
  bolt: "#5ce1ff",
  boltCore: "#f4f0ff",
  bun: "#e8b45c",
  patty: "#5a2e2e",
  lettuce: "#7ed957",
  wrap: "#f2dca8",
  meat: "#a8503a",
  crust: "#e8b45c",
  cheese: "#ffe45c",
  salami: "#e8435a",
  rate: "#5ce1ff",
  spread: "#9dff6a",
  shield: "#c8b6ff",
  sign: "#f4f0ff",
  warn: "#ff3b5c",
  warnLight: "#fff3ac",
  beam: "#ff4d7a",
  beamCore: "#fff3ac",
});
const C = SHOTS;

export function venomShape() {
  const shape = new ShapeBuilder();
  shape.disc(0, -0.05, 0.24, C.venom, 10);
  shape.triangle([-0.2, 0.05, 0], [0.2, 0.05, 0], [0, 0.4, 0], C.venom);
  shape.disc(-0.07, -0.08, 0.08, C.venomDark, 6);
  return shape.build();
}

// A curved banana: three leaves along an arc, darker tips.
export function bananaShape() {
  const shape = new ShapeBuilder();
  shape.leaf(0, -0.12, 2.3, 0.42, 0.24, C.banana);
  shape.leaf(0, -0.12, 0.84, 0.42, 0.24, C.banana);
  shape.rect(-0.12, -0.2, 0.24, 0.16, C.banana);
  shape.rect(-0.34, 0.16, 0.08, 0.08, C.bananaDark);
  shape.rect(0.26, 0.16, 0.08, 0.08, C.bananaDark);
  return shape.build();
}

export function stoneShape() {
  const shape = new ShapeBuilder();
  shape.disc(0, 0, 0.3, C.stoneDark, 6);
  shape.disc(-0.04, 0.04, 0.22, C.stone, 6);
  return shape.build();
}

export function sandShape() {
  const shape = new ShapeBuilder();
  shape.disc(0, 0, 0.32, C.sandDark, 10);
  shape.disc(0.04, 0.03, 0.22, C.sand, 8);
  shape.disc(-0.08, -0.06, 0.08, C.sandDark, 6);
  return shape.build();
}

// A bolt pointing down; the actors turn it along its flight.
export function boltShape() {
  const shape = new ShapeBuilder();
  shape.quad({
    left: -0.2,
    right: 0.2,
    bottom: -0.1,
    top: 0.16,
    topLeft: 0,
    topRight: 0,
    hex: C.bolt,
  });
  shape.triangle([-0.2, -0.1, 0], [0.2, -0.1, 0], [0, -0.55, 0], C.bolt);
  shape.triangle([0, 0.12, 0], [-0.08, -0.1, 0], [0.08, -0.1, 0], C.boltCore);
  return shape.build();
}

export function burgerShape() {
  const shape = new ShapeBuilder();
  shape.disc(0, 0.04, 0.34, C.bun, 10, 0, Math.PI);
  shape.rect(-0.34, -0.05, 0.68, 0.09, C.lettuce);
  shape.rect(-0.32, -0.16, 0.64, 0.11, C.patty);
  shape.rect(-0.3, -0.27, 0.6, 0.11, C.bun);
  return shape.build();
}

export function doenerShape() {
  const shape = new ShapeBuilder();
  shape.triangle([-0.3, 0.3, 0], [0.3, 0.3, 0], [0, -0.4, 0], C.wrap);
  shape.rect(-0.26, 0.2, 0.52, 0.12, C.meat);
  shape.rect(-0.18, 0.3, 0.14, 0.08, C.lettuce);
  shape.rect(0.06, 0.3, 0.14, 0.08, C.salami);
  return shape.build();
}

export function pizzaShape() {
  const shape = new ShapeBuilder();
  shape.triangle([-0.34, 0.28, 0], [0.34, 0.28, 0], [0, -0.38, 0], C.cheese);
  shape.rect(-0.36, 0.22, 0.72, 0.12, C.crust);
  shape.disc(-0.1, 0.08, 0.07, C.salami, 6);
  shape.disc(0.1, -0.05, 0.06, C.salami, 6);
  return shape.build();
}

function tile(shape, hex) {
  shape.rect(-0.5, -0.5, 1, 1, C.black);
  shape.rect(-0.42, -0.42, 0.84, 0.84, hex);
  shape.rect(-0.34, -0.34, 0.68, 0.68, C.black);
}

// Fire rate: two chevrons pointing up.
export function rateShape() {
  const shape = new ShapeBuilder();
  tile(shape, C.rate);
  for (const y of [-0.22, 0.02]) {
    shape.triangle([-0.24, y, 0], [0.24, y, 0], [0, y + 0.22, 0], C.rate);
    shape.triangle([-0.12, y, 0], [0.12, y, 0], [0, y + 0.11, 0], C.black);
  }
  return shape.build();
}

// Spread: three rays fanning up from one point.
export function spreadShape() {
  const shape = new ShapeBuilder();
  tile(shape, C.spread);
  shape.leaf(0, -0.24, Math.PI / 2, 0.5, 0.14, C.spread);
  shape.leaf(0, -0.24, Math.PI / 2 + 0.6, 0.45, 0.14, C.spread);
  shape.leaf(0, -0.24, Math.PI / 2 - 0.6, 0.45, 0.14, C.spread);
  return shape.build();
}

// Shield: a ring with a dot.
export function shieldShape() {
  const shape = new ShapeBuilder();
  tile(shape, C.shield);
  shape.disc(0, 0, 0.27, C.shield, 12);
  shape.disc(0, 0, 0.17, C.black, 12);
  shape.disc(0, 0, 0.07, C.sign, 6);
  return shape.build();
}

// The dashed ring around a shielded angel (radius 1.3), drawn in the overlay; open in the middle.
export function bubbleShape() {
  const shape = new ShapeBuilder();
  const segments = 24;
  const point = (angle, radius) => [Math.cos(angle) * radius, Math.sin(angle) * radius, 0];
  for (let index = 0; index < segments; index += 2) {
    const from = (index / segments) * Math.PI * 2;
    const to = ((index + 1) / segments) * Math.PI * 2;
    shape.triangle(point(from, 1.12), point(from, 1.3), point(to, 1.3), C.shield);
    shape.triangle(point(from, 1.12), point(to, 1.3), point(to, 1.12), C.shield);
  }
  return shape.build();
}

// Unit square (centred), for warning fills, dashes and beams.
export function unitShape(hex = C.warn) {
  const shape = new ShapeBuilder();
  shape.rect(-0.5, -0.5, 1, 1, hex);
  return shape.build();
}

export const MARK_COLORS = Object.freeze({
  warn: C.warn,
  warnLight: C.warnLight,
  beam: C.beam,
  beamCore: C.beamCore,
});

// An arrow pointing left (screen −x) at the edge where a crosser enters, 1 unit long.
export function arrowShape() {
  const shape = new ShapeBuilder();
  shape.triangle([-0.5, 0, 0], [0.05, 0.42, 0], [0.05, -0.42, 0], C.warnLight);
  shape.rect(0.05, -0.15, 0.45, 0.3, C.warnLight);
  shape.triangle([-0.32, 0, 0], [-0.02, 0.22, 0], [-0.02, -0.22, 0], C.warn);
  return shape.build();
}
