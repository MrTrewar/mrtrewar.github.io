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

function deckParts(entity) {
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
    }));
  }

  clear() {
    if (!this.records.length && !this.partsById.size) return;
    this.sync([], 0);
    this.partsById.clear();
  }

  set visible(value) {
    this.group.visible = value;
  }
}
