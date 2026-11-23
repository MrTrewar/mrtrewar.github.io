// Dune enemies of the angel section (round 2 of 2026-11-23): a scarab, an obelisk gun, a rocket
// that launches from the bottom, the laser pyramid and the sphinx. Original designs; sizes match
// angel/kinds.mjs, centred on the origin. The rocket points up.
import { ShapeBuilder } from "./shape-builder.mjs";

const DUNES = Object.freeze({
  black: "#1a1024",
  shell: "#3a7ad6",
  shellLight: "#8fd0ff",
  gold: "#ffd76a",
  sand: "#f0dc9a",
  sandMid: "#d9bf7a",
  sandDark: "#8c7448",
  glyph: "#5ce1ff",
  hull: "#f4f0ff",
  hullShade: "#b8b4d8",
  fin: "#e8435a",
  flame: "#fff3ac",
  stripe: "#3557e8",
  gem: "#ff3b5c",
});
const C = DUNES;

export function scarabShape() {
  const shape = new ShapeBuilder();
  for (const side of [-1, 1])
    for (const y of [-0.2, 0.05, 0.3])
      shape.rect(side > 0 ? 0.38 : -0.58, y, 0.2, 0.06, C.black);
  shape.disc(0, -0.05, 0.42, C.shell, 12);
  shape.rect(-0.03, -0.45, 0.06, 0.75, C.gold);
  shape.disc(-0.16, 0.08, 0.12, C.shellLight, 6);
  shape.disc(0, 0.38, 0.2, C.black, 8);
  shape.rect(-0.18, 0.5, 0.06, 0.12, C.gold);
  shape.rect(0.12, 0.5, 0.06, 0.12, C.gold);
  return shape.build();
}

export function obeliskShape() {
  const shape = new ShapeBuilder();
  shape.rect(-0.7, -1.8, 1.4, 0.3, C.sandDark);
  shape.quad({
    left: -0.55,
    right: 0.55,
    bottom: -1.5,
    top: 1.35,
    topLeft: -0.38,
    topRight: 0.38,
    hex: C.sand,
  });
  shape.quad({
    left: 0.2,
    right: 0.55,
    bottom: -1.5,
    top: 1.35,
    topLeft: 0.14,
    topRight: 0.38,
    hex: C.sandMid,
  });
  shape.triangle([-0.38, 1.35, 0], [0.38, 1.35, 0], [0, 1.8, 0], C.gold);
  shape.disc(0, 0.5, 0.2, C.glyph, 8);
  shape.rect(-0.04, -0.2, 0.08, 0.45, C.sandDark);
  shape.rect(-0.2, -0.6, 0.4, 0.08, C.sandDark);
  shape.rect(-0.15, -1.1, 0.3, 0.08, C.sandDark);
  shape.rect(-0.25, -1.5, 0.5, 0.2, C.glyph);
  return shape.build();
}

export function rocketShape() {
  const shape = new ShapeBuilder();
  shape.triangle([-0.45, -1.0, 0], [-0.2, -0.3, 0], [-0.2, -1.0, 0], C.fin);
  shape.triangle([0.45, -1.0, 0], [0.2, -1.0, 0], [0.2, -0.3, 0], C.fin);
  shape.rect(-0.22, -1.0, 0.44, 1.6, C.hull);
  shape.rect(0.06, -1.0, 0.16, 1.6, C.hullShade);
  shape.triangle([-0.22, 0.6, 0], [0.22, 0.6, 0], [0, 1.2, 0], C.fin);
  shape.disc(0, 0.2, 0.12, C.glyph, 8);
  shape.rect(-0.22, -0.45, 0.44, 0.08, C.stripe);
  return shape.build();
}

// The rocket's exhaust, drawn under it once it launches.
export function flameShape() {
  const shape = new ShapeBuilder();
  shape.triangle([-0.2, -1.0, 0], [0.2, -1.0, 0], [0, -1.75, 0], C.gem);
  shape.triangle([-0.12, -1.0, 0], [0.12, -1.0, 0], [0, -1.5, 0], C.flame);
  return shape.build();
}

export function pyramidShape() {
  const shape = new ShapeBuilder();
  shape.triangle([-1.6, -1.4, 0], [1.6, -1.4, 0], [0, 1.4, 0], C.sand);
  shape.triangle([0, -1.4, 0], [1.6, -1.4, 0], [0, 1.4, 0], C.sandMid);
  for (let row = 1; row < 5; row++) {
    const y = -1.4 + row * 0.56;
    const half = 1.6 * (1 - row / 5);
    shape.rect(-half, y, half * 2, 0.06, C.sandDark);
  }
  shape.triangle(
    [-0.3, 1.2 - 0.85, 0],
    [0.3, 1.2 - 0.85, 0],
    [0, 1.4, 0],
    C.gold,
  );
  shape.disc(0, -0.25, 0.32, C.black, 10);
  shape.disc(0, -0.25, 0.2, C.gem, 8);
  shape.rect(-0.55, -0.27, 0.25, 0.05, C.black);
  shape.rect(0.3, -0.27, 0.25, 0.05, C.black);
  return shape.build();
}

// Front view of the sphinx: striped head cloth, a calm face, paws in front.
export function sphinxShape() {
  const shape = new ShapeBuilder();
  shape.rect(-2.2, -1.5, 4.4, 1.2, C.sandMid);
  shape.rect(-2.2, -1.5, 1.1, 0.4, C.sand);
  shape.rect(1.1, -1.5, 1.1, 0.4, C.sand);
  shape.quad({
    left: -1.25,
    right: 1.25,
    bottom: -0.5,
    top: 0.9,
    topLeft: -0.8,
    topRight: 0.8,
    hex: C.stripe,
  });
  for (let index = 0; index < 4; index++) {
    const y = -0.4 + index * 0.33;
    shape.rect(-1.2 + index * 0.1, y, 2.4 - index * 0.2, 0.12, C.gold);
  }
  shape.quad({
    left: -0.6,
    right: 0.6,
    bottom: -0.45,
    top: 1.05,
    topLeft: -0.55,
    topRight: 0.55,
    hex: C.sand,
  });
  shape.disc(0, 1.15, 0.6, C.stripe, 12, 0, Math.PI);
  shape.rect(-0.55, 1.05, 1.1, 0.12, C.gold);
  shape.rect(-0.4, 0.45, 0.25, 0.1, C.black);
  shape.rect(0.15, 0.45, 0.25, 0.1, C.black);
  shape.rect(-0.08, 0.05, 0.16, 0.3, C.sandDark);
  shape.rect(-0.25, -0.2, 0.5, 0.07, C.sandDark);
  shape.rect(-0.12, -0.75, 0.24, 0.3, C.gold);
  return shape.build();
}
