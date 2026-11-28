// Power-ups of the angel section beyond rate and spread (phase 6 round 2, user 2026-11-28: "auch
// schilde etc"): every kind has its own outline, never only its own colour, with a dark rim so it
// reads on any sky. Also the wingman, the two special feathers, and the rings of the shock wave.
// Sizes in world units (16 game pixels each), centred on the origin.
import { ShapeBuilder } from "./shape-builder.mjs";

export const POWER_COLORS = Object.freeze({
  black: "#1a1024",
  sign: "#f4f0ff",
  shield: "#c8b6ff",
  shieldDark: "#8a74d6",
  wing: "#ffe9a8",
  wingDark: "#ffc23d",
  pierce: "#e6f6ff",
  pierceEdge: "#5ce1ff",
  wall: "#ff4d7a",
  homing: "#3fe0c0",
  shock: "#ffe45c",
  shockCore: "#ff8a3d",
  slow: "#9fc8ff",
  sand: "#fff3ac",
  double: "#ffc23d",
  doubleLight: "#ffe9a8",
});
const C = POWER_COLORS;

// A convex outline as a fan from its first corner.
function fan(shape, points, hex) {
  for (let index = 1; index < points.length - 1; index++)
    shape.triangle(
      [...points[0], 0],
      [...points[index], 0],
      [...points[index + 1], 0],
      hex,
    );
}

const scaled = (points, factor) =>
  points.map(([x, y]) => [x * factor, y * factor]);

// A straight stroke from one point to another.
function stroke(shape, from, to, width, hex) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const length = Math.hypot(dx, dy) || 1;
  const side = [(-dy / length) * (width / 2), (dx / length) * (width / 2)];
  fan(
    shape,
    [
      [from[0] - side[0], from[1] - side[1]],
      [to[0] - side[0], to[1] - side[1]],
      [to[0] + side[0], to[1] + side[1]],
      [from[0] + side[0], from[1] + side[1]],
    ],
    hex,
  );
}

function star(shape, points, outer, inner, hex) {
  const corner = (index) => {
    const angle = (index / (points * 2)) * Math.PI * 2 + Math.PI / 2;
    const radius = index % 2 === 0 ? outer : inner;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius, 0];
  };
  for (let index = 0; index < points * 2; index++)
    shape.triangle([0, 0, 0], corner(index), corner(index + 1), hex);
}

const HEATER = Object.freeze([
  [0, -0.62],
  [0.5, -0.05],
  [0.5, 0.54],
  [-0.5, 0.54],
  [-0.5, -0.05],
]);

// Shield: a heater shield, darker on one side, with a light boss in the middle.
export function shieldShape() {
  const shape = new ShapeBuilder();
  fan(shape, HEATER, C.black);
  fan(shape, scaled(HEATER, 0.82), C.shield);
  shape.triangle([0, -0.5, 0], [0.41, -0.04, 0], [0, -0.04, 0], C.shieldDark);
  shape.rect(0, -0.04, 0.41, 0.48, C.shieldDark);
  fan(
    shape,
    [
      [0, -0.2],
      [0.2, 0.06],
      [0, 0.32],
      [-0.2, 0.06],
    ],
    C.sign,
  );
  return shape.build();
}

// The winged helper: a small head with a halo between two wings. `rim` adds the dark outline.
function helper(shape, rim) {
  const wings = (length, width, hex) => {
    for (const side of [-1, 1])
      for (const [angle, share] of [
        [0.55, 1],
        [0.05, 0.9],
        [-0.45, 0.7],
      ])
        shape.leaf(
          side * 0.12,
          0,
          side > 0 ? angle : Math.PI - angle,
          length * share,
          width,
          hex,
        );
  };
  if (rim) {
    wings(0.74, 0.46, C.black);
    shape.disc(0, -0.04, 0.33, C.black, 10);
    shape.rect(-0.27, 0.34, 0.54, 0.2, C.black);
  }
  wings(0.62, 0.3, C.wing);
  wings(0.4, 0.16, C.wingDark);
  shape.disc(0, -0.04, 0.24, C.sign, 10);
  shape.rect(-0.2, 0.39, 0.4, 0.1, C.wingDark);
}

export function wingShape() {
  const shape = new ShapeBuilder();
  helper(shape, true);
  return shape.build();
}

// The wingman beside the angel: the same helper, drawn smaller by the actors.
export const mateShape = wingShape;

// Pierce: an arrow going up through a bar.
export function pierceShape() {
  const shape = new ShapeBuilder();
  shape.rect(-0.56, -0.3, 1.12, 0.32, C.black);
  shape.rect(-0.17, -0.62, 0.34, 0.9, C.black);
  shape.triangle([-0.44, 0.14, 0], [0.44, 0.14, 0], [0, 0.72, 0], C.black);
  shape.rect(-0.48, -0.22, 0.96, 0.16, C.wall);
  shape.rect(-0.09, -0.54, 0.18, 0.8, C.pierce);
  shape.triangle([-0.3, 0.2, 0], [0.3, 0.2, 0], [0, 0.6, 0], C.pierce);
  shape.rect(-0.03, -0.5, 0.06, 0.74, C.pierceEdge);
  return shape.build();
}

// Homing: a round sight with four ticks and a dot.
export function homingShape() {
  const shape = new ShapeBuilder();
  for (const [width, height] of [
    [0.3, 1.36],
    [1.36, 0.3],
  ])
    shape.rect(-width / 2, -height / 2, width, height, C.black);
  shape.disc(0, 0, 0.54, C.black, 16);
  for (const [width, height] of [
    [0.14, 1.2],
    [1.2, 0.14],
  ])
    shape.rect(-width / 2, -height / 2, width, height, C.homing);
  shape.disc(0, 0, 0.45, C.homing, 16);
  shape.disc(0, 0, 0.3, C.black, 12);
  shape.disc(0, 0, 0.12, C.sign, 8);
  return shape.build();
}

// Shock wave: a star with eight points.
export function shockShape() {
  const shape = new ShapeBuilder();
  star(shape, 8, 0.72, 0.38, C.black);
  star(shape, 8, 0.6, 0.28, C.shock);
  star(shape, 8, 0.3, 0.14, C.shockCore);
  return shape.build();
}

// Slow motion: an hourglass with sand below.
export function slowShape() {
  const shape = new ShapeBuilder();
  shape.rect(-0.52, -0.66, 1.04, 1.32, C.black);
  shape.rect(-0.44, 0.44, 0.88, 0.14, C.slow);
  shape.rect(-0.44, -0.58, 0.88, 0.14, C.slow);
  shape.triangle([-0.36, 0.44, 0], [0.36, 0.44, 0], [0, 0, 0], C.slow);
  shape.triangle([-0.36, -0.44, 0], [0.36, -0.44, 0], [0, 0, 0], C.slow);
  shape.triangle([-0.26, -0.44, 0], [0.26, -0.44, 0], [0, -0.14, 0], C.sand);
  shape.rect(-0.03, -0.14, 0.06, 0.3, C.sand);
  return shape.build();
}

const HEXAGON = Object.freeze(
  Array.from({ length: 6 }, (_, index) => {
    const angle = (index / 6) * Math.PI * 2;
    return [Math.cos(angle) * 0.66, Math.sin(angle) * 0.66];
  }),
);

// Double points: a six-sided coin with "×2".
export function doubleShape() {
  const shape = new ShapeBuilder();
  fan(shape, HEXAGON, C.black);
  fan(shape, scaled(HEXAGON, 0.86), C.double);
  fan(shape, scaled(HEXAGON, 0.7), C.doubleLight);
  stroke(shape, [-0.36, -0.2], [-0.08, 0.08], 0.09, C.black);
  stroke(shape, [-0.36, 0.08], [-0.08, -0.2], 0.09, C.black);
  for (const [left, bottom, width, height] of [
    [0.03, 0.15, 0.32, 0.09],
    [0.26, -0.02, 0.09, 0.2],
    [0.03, -0.06, 0.32, 0.09],
    [0.03, -0.26, 0.09, 0.24],
    [0.03, -0.26, 0.32, 0.09],
  ])
    shape.rect(left, bottom, width, height, C.black);
  return shape.build();
}

// A piercing feather: long, pale, with a pointed head.
export function lanceShape() {
  const shape = new ShapeBuilder();
  shape.rect(-0.11, -0.55, 0.22, 0.8, C.pierceEdge);
  shape.triangle([-0.2, 0.2, 0], [0.2, 0.2, 0], [0, 0.62, 0], C.pierceEdge);
  shape.rect(-0.04, -0.5, 0.08, 0.95, C.pierce);
  return shape.build();
}

// A homing feather: a dart with two fins, turned along its flight by the actors.
export function seekerShape() {
  const shape = new ShapeBuilder();
  shape.triangle([-0.2, -0.38, 0], [0.2, -0.38, 0], [0, -0.05, 0], C.homing);
  shape.rect(-0.06, -0.3, 0.12, 0.5, C.sign);
  shape.triangle([-0.16, 0.1, 0], [0.16, 0.1, 0], [0, 0.42, 0], C.homing);
  return shape.build();
}

// The ring of the shock wave (radius 1), scaled up by the actors as it runs outwards.
export function waveShape() {
  const shape = new ShapeBuilder();
  const segments = 32;
  const point = (angle, radius) => [
    Math.cos(angle) * radius,
    Math.sin(angle) * radius,
    0,
  ];
  for (let index = 0; index < segments; index++) {
    const from = (index / segments) * Math.PI * 2;
    const to = ((index + 1) / segments) * Math.PI * 2;
    const hex = index % 2 === 0 ? C.shock : C.sign;
    shape.triangle(point(from, 0.93), point(from, 1), point(to, 1), hex);
    shape.triangle(point(from, 0.93), point(to, 1), point(to, 0.93), hex);
  }
  return shape.build();
}
