// Flat shapes of the angel section (spec 16.4, 16.6), drawn with the scenery's ShapeBuilder in
// the palette of section 6.2: four enemy kinds, both kinds of shots, clouds, tree crowns and the
// dark vines beside the play column. Sizes in world units, centred on the origin.
import { ShapeBuilder, seededRandom } from "./shape-builder.mjs";

export const ANGEL_COLORS = Object.freeze({
  lime: "#b6e36a",
  gold: "#ffd76a",
  cream: "#fff3ac",
  stoneLight: "#f0dc9a",
  stone: "#c9a868",
  stoneDark: "#7d6a45",
  leafDark: "#143f3c",
  leaf: "#1c5148",
  leafLight: "#2c5a4e",
  moss: "#3f7a4e",
  purple: "#7a5cd6",
  ghost: "#3a2456",
  outline: "#1a1024",
  magenta: "#ff4d7a",
  pale: "#d9e6a1",
  cloud: "#eef3c9",
  cloudShade: "#b9d6a6",
});
const C = ANGEL_COLORS;

export function knotShape() {
  const shape = new ShapeBuilder();
  for (let index = 0; index < 8; index++) {
    const angle = (index / 8) * Math.PI * 2 + 0.2;
    shape.leaf(
      Math.cos(angle) * 0.45,
      Math.sin(angle) * 0.45,
      angle,
      0.55,
      0.32,
      C.lime,
    );
  }
  shape.disc(0, 0, 0.7, C.leaf, 12);
  shape.disc(-0.12, 0.14, 0.5, C.leafLight, 10);
  shape.rect(-0.45, -0.1, 0.9, 0.12, C.leafDark);
  shape.rect(-0.1, -0.45, 0.12, 0.9, C.leafDark);
  shape.disc(0, 0, 0.2, C.purple, 8);
  return shape.build();
}

export function blockShape() {
  const shape = new ShapeBuilder();
  shape.rect(-1.25, -1, 2.5, 2, C.stone);
  shape.rect(-1.25, 0.72, 2.5, 0.28, C.stoneLight);
  shape.rect(-1.25, -1, 2.5, 0.3, C.stoneDark);
  shape.rect(-1.25, 0.02, 2.5, 0.1, C.stoneDark);
  shape.rect(-0.3, 0.12, 0.1, 0.6, C.stoneDark);
  shape.rect(0.55, -0.7, 0.1, 0.72, C.stoneDark);
  shape.rect(-0.95, -0.7, 0.1, 0.72, C.stoneDark);
  shape.rect(-1.25, 0.72, 0.6, 0.16, C.lime);
  shape.rect(0.7, -0.4, 0.4, 0.16, C.moss);
  return shape.build();
}

export function idolShape() {
  const shape = new ShapeBuilder();
  shape.quad({
    left: -0.9,
    right: 0.9,
    bottom: 1,
    top: 1.45,
    topLeft: -0.35,
    topRight: 0.35,
    hex: C.stone,
  });
  shape.rect(-1.1, -1.2, 2.2, 2.25, C.stoneDark);
  shape.rect(-1.3, -0.3, 0.25, 0.8, C.stoneDark);
  shape.rect(1.05, -0.3, 0.25, 0.8, C.stoneDark);
  shape.rect(-1.1, 0.45, 2.2, 0.3, C.stone);
  shape.rect(-0.8, 0.05, 0.5, 0.32, C.lime);
  shape.rect(0.3, 0.05, 0.5, 0.32, C.lime);
  shape.rect(-0.15, -0.45, 0.3, 0.5, C.stone);
  shape.rect(-0.6, -0.95, 1.2, 0.25, C.outline);
  shape.rect(-0.45, -0.9, 0.15, 0.15, C.stoneLight);
  shape.rect(0.3, -0.9, 0.15, 0.15, C.stoneLight);
  return shape.build();
}

export function ghostShape() {
  const shape = new ShapeBuilder();
  shape.disc(0, 0.15, 0.72, C.ghost, 12, 0, Math.PI);
  shape.rect(-0.72, -0.5, 1.44, 0.66, C.ghost);
  for (let index = 0; index < 4; index++) {
    const left = -0.72 + index * 0.36;
    shape.triangle(
      [left, -0.5, 0],
      [left + 0.36, -0.5, 0],
      [left + 0.18, -0.95, 0],
      C.ghost,
    );
  }
  shape.disc(-0.2, 0.42, 0.34, C.purple, 8, 0.4, 2.6);
  shape.rect(-0.38, 0, 0.22, 0.26, C.pale);
  shape.rect(0.16, 0, 0.22, 0.26, C.pale);
  return shape.build();
}

export function featherShape() {
  const shape = new ShapeBuilder();
  shape.quad({
    left: -0.13,
    right: 0.13,
    bottom: -0.38,
    top: 0.22,
    topLeft: -0.06,
    topRight: 0.06,
    hex: C.gold,
  });
  shape.rect(-0.05, -0.2, 0.1, 0.45, C.cream);
  return shape.build();
}

export function orbShape() {
  const shape = new ShapeBuilder();
  shape.disc(0, 0, 0.3, C.magenta, 10);
  shape.disc(0, 0, 0.15, C.cream, 8);
  return shape.build();
}

export function cloudShape(seed) {
  const random = seededRandom(seed);
  const shape = new ShapeBuilder();
  const puffs = 4 + Math.floor(random() * 3);
  for (let index = 0; index < puffs; index++) {
    const x = (index / (puffs - 1) - 0.5) * 4;
    const radius = 0.8 + random() * 0.7 - Math.abs(x) * 0.12;
    shape.disc(x, radius * 0.3 - 0.25, radius, C.cloudShade, 10);
  }
  for (let index = 0; index < puffs; index++) {
    const x = (index / (puffs - 1) - 0.5) * 3.6;
    const radius = 0.65 + random() * 0.6 - Math.abs(x) * 0.12;
    shape.disc(x, radius * 0.3, radius, C.cloud, 10);
  }
  return shape.build();
}

// Tree crowns along the bottom of a view `width` wide: the start of the climb (spec 16.6).
export function canopyShape(width) {
  const random = seededRandom(17);
  const shape = new ShapeBuilder();
  const rows = [
    [C.leafDark, 3.2, 1.6],
    [C.leaf, 1.8, 1.3],
    [C.leafLight, 0.6, 1.0],
  ];
  for (const [hex, top, radius] of rows) {
    for (let x = -width / 2 - 2; x < width / 2 + 2; x += radius * 1.3) {
      const size = radius * (0.8 + random() * 0.5);
      shape.disc(x, top + random() * 0.8, size, hex, 10);
    }
    shape.rect(-width / 2 - 3, -6, width + 6, top + 6, hex);
  }
  return shape.build();
}

// Dark hanging vines that end at x = 0 and reach `width` to the left, repeating every `height`.
export function vineShape(width, height) {
  const random = seededRandom(29);
  const shape = new ShapeBuilder();
  shape.rect(-width, 0, width - 0.2, height, C.leafDark);
  for (let y = 0; y < height; y += 1.1) {
    const reach = 0.4 + random() * 0.9;
    shape.leaf(-0.3, y, -0.5 + random() * 0.4, reach, 0.5, C.leaf);
    if (random() < 0.3) shape.disc(-0.4, y + 0.5, 0.25, C.leafLight, 6);
  }
  return shape.build();
}
