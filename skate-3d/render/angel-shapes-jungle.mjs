// Jungle enemies of the angel section (round 2 of 2026-11-23): a toucan that dives beak first, a
// vine snake hanging from the canopy and the big banana monkey. Original figures; sizes match
// angel/kinds.mjs (toucan radius 0.75, snake 0.55 × 1.3, monkey 1.4 × 1.4), centred on the origin.
// Screen-up shapes; the actors tilt them along their path.
import { ShapeBuilder } from "./shape-builder.mjs";

const JUNGLE = Object.freeze({
  black: "#1a1024",
  feather: "#2a2440",
  chest: "#fff3ac",
  beak: "#ffd76a",
  beakTip: "#e8435a",
  eye: "#5ce1ff",
  scale: "#7ed957",
  scaleDark: "#2f7a3a",
  belly: "#d9f2a1",
  tongue: "#e8435a",
  fur: "#5a3a2a",
  furDark: "#36221a",
  face: "#e8c8a0",
  banana: "#ffe45c",
  bananaDark: "#c9a020",
});
const C = JUNGLE;

// Toucan seen from the side while it dives: the big beak points down.
export function toucanShape() {
  const shape = new ShapeBuilder();
  // Wings spread up and out while it falls.
  shape.leaf(-0.2, 0.1, Math.PI / 2 + 0.75, 1.0, 0.55, C.feather);
  shape.leaf(0.2, 0.1, Math.PI / 2 - 0.75, 1.0, 0.55, C.feather);
  shape.leaf(-0.5, 0.55, Math.PI / 2 + 0.9, 0.4, 0.3, C.chest);
  shape.leaf(0.5, 0.55, Math.PI / 2 - 0.9, 0.4, 0.3, C.chest);
  shape.disc(0, 0.15, 0.55, C.black, 12);
  shape.disc(0.05, -0.05, 0.36, C.chest, 10);
  shape.quad({
    left: -0.32,
    right: 0.3,
    bottom: -0.85,
    top: -0.22,
    topLeft: -0.32,
    topRight: 0.3,
    hex: C.beak,
  });
  shape.triangle(
    [-0.32, -0.85, 0],
    [0.3, -0.85, 0],
    [-0.1, -1.0, 0],
    C.beakTip,
  );
  shape.rect(-0.32, -0.36, 0.62, 0.08, C.black);
  shape.disc(-0.2, 0.1, 0.12, C.eye, 6);
  shape.rect(-0.22, 0.08, 0.05, 0.05, C.black);
  return shape.build();
}

// A green snake hanging head down from a vine, a lighter belly and a forked tongue.
export function snakeShape() {
  const shape = new ShapeBuilder();
  shape.rect(-0.08, 0.9, 0.16, 0.45, C.scaleDark);
  for (let index = 0; index < 5; index++) {
    const y = 0.85 - index * 0.38;
    const x = (index % 2 ? 0.1 : -0.1) * (index > 0 ? 1 : 0);
    shape.disc(x, y, 0.3, index % 2 ? C.scale : C.scaleDark, 10);
    shape.rect(x - 0.08, y - 0.12, 0.16, 0.22, C.belly);
  }
  shape.disc(0, -0.95, 0.42, C.scale, 12);
  shape.rect(-0.3, -1.0, 0.6, 0.12, C.scaleDark);
  shape.disc(-0.17, -0.85, 0.09, C.chest, 6);
  shape.disc(0.17, -0.85, 0.09, C.chest, 6);
  shape.rect(-0.2, -0.88, 0.05, 0.06, C.black);
  shape.rect(0.15, -0.88, 0.05, 0.06, C.black);
  shape.rect(-0.03, -1.35, 0.06, 0.3, C.tongue);
  shape.triangle(
    [-0.03, -1.35, 0],
    [-0.15, -1.45, 0],
    [0.0, -1.3, 0],
    C.tongue,
  );
  shape.triangle([0.03, -1.35, 0], [0.15, -1.45, 0], [0.0, -1.3, 0], C.tongue);
  return shape.build();
}

// The big monkey: round dark fur, a pale face, long arms and a banana held up to throw.
export function monkeyShape() {
  const shape = new ShapeBuilder();
  shape.quad({
    left: -1.4,
    right: -0.9,
    bottom: -0.2,
    top: 0.9,
    hex: C.furDark,
  });
  shape.quad({ left: 0.9, right: 1.4, bottom: 0.2, top: 1.35, hex: C.furDark });
  shape.disc(-1.15, -0.3, 0.32, C.face, 8);
  shape.disc(1.15, 1.3, 0.3, C.face, 8);
  shape.disc(0, -0.45, 0.95, C.fur, 14);
  shape.disc(0, -0.55, 0.55, C.face, 12);
  shape.rect(-0.75, -1.4, 0.45, 0.4, C.furDark);
  shape.rect(0.3, -1.4, 0.45, 0.4, C.furDark);
  shape.disc(0, 0.55, 0.8, C.fur, 14);
  shape.disc(-0.78, 0.65, 0.28, C.face, 8);
  shape.disc(0.78, 0.65, 0.28, C.face, 8);
  shape.disc(0, 0.42, 0.52, C.face, 12);
  shape.disc(-0.2, 0.7, 0.16, C.face, 8);
  shape.disc(0.2, 0.7, 0.16, C.face, 8);
  shape.rect(-0.3, 0.6, 0.14, 0.16, C.black);
  shape.rect(0.16, 0.6, 0.14, 0.16, C.black);
  shape.rect(-0.25, 0.22, 0.5, 0.08, C.furDark);
  shape.leaf(1.0, 1.25, 0.6, 0.75, 0.32, C.banana);
  shape.rect(1.0, 1.2, 0.12, 0.12, C.bananaDark);
  return shape.build();
}
