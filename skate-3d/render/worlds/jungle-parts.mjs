// Building parts of the jungle play layer: boxes for the instanced tile pools of
// jungle-surfaces.mjs. A part is { pool, x, y, z, size: [x, y, z], color?, origin: [u, v], tilt?,
// glow? } relative to the entity top at its middle; forward is -z.
import * as THREE from "three";

import { JUNGLE } from "../palettes.mjs";

export const PX = 1 / 16;
export const DECK_HEIGHT = 12 * PX;
export const EDGE_HEIGHT = 2 * PX;
// Supports end inside the river mist (see jungle-foreground.mjs).
export const RIVER_Y = -9.3;

export const color = (hex) => new THREE.Color(hex);
export const EDGE = color(JUNGLE.edge);
export const CAP = color(JUNGLE.tiles.support[2]);

// A box spanning from `top` down to `bottom` (heights relative to the entity top).
// Texture v is 0 at the top edge, so the lit tile row always sits right under it.
export const column = (pool, z, top, bottom, depth, width) => ({
  pool,
  x: 0,
  y: (top + bottom) / 2,
  z,
  size: [depth, top - bottom, width],
  origin: [-z + width / 2, -(top - bottom) / 2],
});

// A plain-coloured box (solid pool).
export const solid = (x, y, z, size, tint, extra = {}) => ({
  pool: "solid",
  x,
  y,
  z,
  size,
  color: tint,
  origin: [0, 0],
  ...extra,
});

// Supports from under the deck down to the river at the offsets z; `topAt(z)` gives the deck
// height there (a slope) relative to the entity top. Other worlds pass their ground and cap tint.
export function supportParts(entity, offsets, width, topAt = () => 0, ground = RIVER_Y, cap = CAP) {
  const bottom = ground - entity.y;
  const depth = Math.min(entity.width, 1.6) * 0.8;
  return offsets.flatMap((z) => [
    column("support", z, topAt(z) - DECK_HEIGHT, bottom, depth, width),
    solid(
      0.02,
      topAt(z) - DECK_HEIGHT - PX,
      z,
      [depth + 0.04, 2 * PX, width + 0.25],
      cap,
    ),
  ]);
}

// A flat box on the front face of a deck (slightly wider than the deck, so it reads from the side).
export const facePart = (width, y, z, height, depth, tint) =>
  solid(0.04, y, z, [width + 0.08, height, depth], tint);

// The deck box and its moss edge line, tilted from height 0 at the near end (+z) to `rise` at
// the far end (-z); `pattern` is the tile pool.
export function tiltedDeck({ length, width }, rise, pattern, edge = EDGE) {
  const tilt = Math.atan2(rise, length);
  const span = Math.hypot(length, rise);
  const lift = DECK_HEIGHT / 2 / Math.cos(tilt);
  return [
    {
      pool: pattern,
      x: 0,
      y: rise / 2 - lift,
      z: 0,
      size: [width, DECK_HEIGHT, span],
      origin: [span / 2, -DECK_HEIGHT / 2],
      tilt,
    },
    solid(
      0.02,
      rise / 2 - EDGE_HEIGHT / 2,
      0,
      [width + 0.04, EDGE_HEIGHT, span],
      edge,
      { tilt },
    ),
  ];
}
