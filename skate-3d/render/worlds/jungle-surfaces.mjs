// Play layer of the jungle (diorama rule): bright stone or plank decks with a moss edge line,
// dark supports down to the river, glowing rails. All surfaces share five instanced pools.
import * as THREE from "three";

import { JUNGLE } from "../palettes.mjs";
import { TiledPool } from "../tiled-pool.mjs";

const PX = 1 / 16;
const DECK_HEIGHT = 12 * PX;
const EDGE_HEIGHT = 2 * PX;
const RAIL_HEIGHT = 3 * PX;
// Supports end inside the river mist (see jungle-foreground.mjs).
const RIVER_Y = -9.3;
const POOL_CAPACITY = Object.freeze({
  stone: 160,
  planks: 160,
  support: 160,
  metal: 200,
  solid: 320,
});
const color = (hex) => new THREE.Color(hex);
const EDGE = color(JUNGLE.edge);
const RAIL = color(JUNGLE.rail);
const MARK = color(JUNGLE.precisionMark);
const PUSH_MARK = color(JUNGLE.pushMark);
const BRAKE_MARK = color(JUNGLE.brakeMark);
const ARROWS = 4;
const ARROW_SPACING = 0.5;
// One ">" over the deck front: rows of 2 px, the middle row furthest forward (-z).
const ARROW_ROWS = Object.freeze([
  [-2, 0],
  [-4, -2],
  [-6, -4],
  [-8, -2],
  [-10, 0],
]);
const CAP = color(JUNGLE.tiles.support[2]);

// A box spanning from `top` down to `bottom` (heights relative to the entity top).
// Texture v is 0 at the top edge, so the lit tile row always sits right under it.
const column = (pool, z, top, bottom, depth, width) => ({
  pool,
  x: 0,
  y: (top + bottom) / 2,
  z,
  size: [depth, top - bottom, width],
  origin: [-z + width / 2, -(top - bottom) / 2],
});

function supportParts(entity, offsets, width) {
  const bottom = RIVER_Y - entity.y;
  return offsets.flatMap((z) => [
    column(
      "support",
      z,
      -DECK_HEIGHT,
      bottom,
      Math.min(entity.width, 1.6) * 0.8,
      width,
    ),
    {
      pool: "solid",
      x: 0.02,
      y: -DECK_HEIGHT - PX,
      z,
      size: [Math.min(entity.width, 1.6) * 0.8 + 0.04, 2 * PX, width + 0.25],
      color: CAP,
      origin: [0, 0],
    },
  ]);
}

// A flat box on the front face of a deck (slightly wider than the deck, so it reads from the side).
const facePart = (width, y, z, height, depth, tint) => ({
  pool: "solid",
  x: 0.04,
  y,
  z,
  size: [width + 0.08, height, depth],
  color: tint,
  origin: [0, 0],
});

// Push cue: four ">" arrows on the last metres of the take-off and an orange edge line there.
// Forward is -z (screen x grows towards -z), so the far end sits at -length / 2.
function pushCueParts({ length, width }) {
  const parts = [];
  const stretch = Math.min(length * 0.45, ARROWS * ARROW_SPACING + 0.6);
  for (let index = 0; index < ARROWS; index++) {
    const z = -length / 2 + 0.35 + index * ARROW_SPACING;
    for (const [row, shift] of ARROW_ROWS)
      parts.push(facePart(width, row * PX, z + shift * PX, 2 * PX, 4 * PX, PUSH_MARK));
  }
  parts.push(
    facePart(width, -EDGE_HEIGHT / 2, -length / 2 + stretch / 2, EDGE_HEIGHT + PX, stretch, PUSH_MARK),
  );
  return parts;
}

// Brake stones and the brake target: blue edge line and a blue bar at both ends.
function brakeParts({ length, width }) {
  const bars = [-1, 1].map((end) =>
    facePart(width, -DECK_HEIGHT / 2, end * (length / 2 - 0.15), 8 * PX, 3 * PX, BRAKE_MARK),
  );
  return [facePart(width, -EDGE_HEIGHT / 2, 0, EDGE_HEIGHT + PX, length, BRAKE_MARK), ...bars];
}

function deckParts(entity) {
  const parts = [...plainDeckParts(entity)];
  if (entity.cue === "push") parts.push(...pushCueParts(entity));
  if (entity.motif === "stone" || entity.motif === "brake")
    parts.push(...brakeParts(entity));
  return parts;
}

function plainDeckParts(entity) {
  const { length, width, motif } = entity;
  const pattern = motif === "log" || motif === "rest" ? "planks" : "stone";
  const parts = [
    {
      pool: pattern,
      x: 0,
      y: -DECK_HEIGHT / 2,
      z: 0,
      size: [width, DECK_HEIGHT, length],
      origin: [length / 2, -DECK_HEIGHT / 2],
    },
    {
      pool: "solid",
      x: 0.02,
      y: -EDGE_HEIGHT / 2,
      z: 0,
      size: [width + 0.04, EDGE_HEIGHT, length],
      color: EDGE,
      origin: [0, 0],
    },
    ...supportParts(entity, [-length * 0.35, length * 0.35], 1),
  ];
  if (motif !== "precision") return parts;
  for (const end of [-1, 1]) {
    for (let index = 0; index < 3; index++) {
      const z = end * (length / 2 - 0.4 - index * 0.25);
      parts.push({
        pool: "solid",
        x: 0.04,
        y: -DECK_HEIGHT / 2,
        z,
        size: [width + 0.08, 6 * PX, 2 * PX],
        color: MARK,
        origin: [0, 0],
      });
    }
  }
  return parts;
}

function railParts(entity) {
  const { length } = entity;
  const posts = [];
  for (let z = -length / 2 + 0.45; z < length / 2; z += 3.5) posts.push(z);
  return [
    {
      pool: "solid",
      x: 0,
      y: -RAIL_HEIGHT / 2,
      z: 0,
      size: [0.25, RAIL_HEIGHT, length],
      color: RAIL,
      origin: [0, 0],
    },
    {
      pool: "metal",
      x: 0,
      y: -RAIL_HEIGHT - PX,
      z: 0,
      size: [0.2, 2 * PX, length],
      origin: [length / 2, -PX],
    },
    ...posts.flatMap((z) => [
      column(
        "metal",
        z,
        -RAIL_HEIGHT - 2 * PX,
        RIVER_Y - entity.y,
        0.15,
        2 * PX,
      ),
    ]),
  ];
}

export class JungleSurfaces {
  constructor(parent) {
    this.group = new THREE.Group();
    parent.add(this.group);
    this.pools = Object.fromEntries(
      Object.entries(POOL_CAPACITY).map(([pattern, capacity]) => [
        pattern,
        new TiledPool(this.group, pattern, JUNGLE.tiles[pattern], capacity),
      ]),
    );
    this.partsById = new Map();
    this.records = [];
  }

  partsFor(entity) {
    if (!this.partsById.has(entity.id))
      this.partsById.set(
        entity.id,
        entity.type === "rail" ? railParts(entity) : deckParts(entity),
      );
    return this.partsById.get(entity.id);
  }

  // entities: simulated surfaces; scroll: snapped distance, so all decks move in whole pixels together.
  sync(entities, scroll) {
    for (const pool of Object.values(this.pools)) pool.begin();
    const live = new Set();
    for (const entity of entities) {
      live.add(entity.id);
      const offsetZ = scroll - entity.at;
      for (const part of this.partsFor(entity))
        this.pools[part.pool].push(part, entity.y, offsetZ);
    }
    for (const pool of Object.values(this.pools)) pool.end();
    for (const id of this.partsById.keys())
      if (!live.has(id)) this.partsById.delete(id);
    this.records = entities.map((entity) => ({
      id: entity.id,
      type: entity.type,
      precision: entity.motif === "precision",
      demand: entity.demand ?? null,
      cue: entity.cue ?? null,
      stone: entity.motif === "stone",
    }));
  }

  clear() {
    if (!this.records.length && !this.partsById.size) return;
    this.sync([], 0);
    this.partsById.clear();
  }
}
