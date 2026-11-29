// Play layer of a world (diorama rule): bright decks with an edge line in the world's accent, dark
// supports down to the ground, glowing rails, push and brake markings. All surfaces of a world
// share five instanced tile pools (five draw calls). Phase 5 part 2: the jungle code became this
// shared class; a world passes its style:
//   tiles:      tones per pool { stone, planks, support, metal, solid } (render/palettes.mjs)
//   colors:     { edge, rail, precision, push, brake, glowDim, glowBright, pushOutline?,
//                 underline? } underline: a dark line under every deck (bright sky behind it)
//   ground:     height the supports reach down to; cap: tint of the support caps
//   deckPool:   pool of a plain deck by motif; blockParts(entity): parts of a block or null
//   railPost:   pool of the rail posts
import * as THREE from "three";

import { TiledPool } from "../tiled-pool.mjs";
import { surfacePose } from "../surface-pose.mjs";
import {
  DECK_HEIGHT,
  EDGE_HEIGHT,
  PX,
  color,
  column,
  facePart,
  supportParts,
} from "./jungle-parts.mjs";

const RAIL_HEIGHT = 3 * PX;
const POOL_CAPACITY = Object.freeze({
  stone: 160,
  planks: 160,
  support: 160,
  metal: 200,
  solid: 460,
});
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

// Push cue: four ">" arrows on the last metres of the take-off and an edge line there in the push
// colour. Forward is -z (screen x grows towards -z), so the far end sits at -length / 2. Worlds
// with a light deck put a dark outline behind every arrow row (the shape reads, not only the hue).
function pushCueParts({ length, width }, colors) {
  const parts = [];
  const stretch = Math.min(length * 0.45, ARROWS * ARROW_SPACING + 0.6);
  for (let index = 0; index < ARROWS; index++) {
    const z = -length / 2 + 0.35 + index * ARROW_SPACING;
    for (const [row, shift] of ARROW_ROWS) {
      if (colors.pushOutline)
        parts.push({
          ...facePart(
            width,
            row * PX,
            z + shift * PX,
            4 * PX,
            6 * PX,
            colors.pushOutline,
          ),
          x: 0.03,
        });
      parts.push(
        facePart(width, row * PX, z + shift * PX, 2 * PX, 4 * PX, colors.push),
      );
    }
  }
  parts.push(
    facePart(
      width,
      -EDGE_HEIGHT / 2,
      -length / 2 + stretch / 2,
      EDGE_HEIGHT + PX,
      stretch,
      colors.push,
    ),
  );
  return parts;
}

// Brake stones and the brake target: edge line in the brake colour and a bar at both ends.
function brakeParts({ length, width }, colors) {
  const bars = [-1, 1].map((end) =>
    facePart(
      width,
      -DECK_HEIGHT / 2,
      end * (length / 2 - 0.15),
      8 * PX,
      3 * PX,
      colors.brake,
    ),
  );
  return [
    facePart(
      width,
      -EDGE_HEIGHT / 2,
      0,
      EDGE_HEIGHT + PX,
      length,
      colors.brake,
    ),
    ...bars,
  ];
}

function plainDeckParts(entity, style) {
  const { length, width, motif } = entity;
  const parts = [
    {
      pool: style.deckPool(motif),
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
      color: style.colors.edge,
      origin: [0, 0],
    },
    ...supportParts(
      entity,
      [-length * 0.35, length * 0.35],
      1,
      () => 0,
      style.ground,
      style.cap,
    ),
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
        color: style.colors.precision,
        origin: [0, 0],
      });
    }
  }
  return parts;
}

function underlineParts({ length, width, type }, colors) {
  if (!colors.underline || type === "rail") return [];
  return [
    {
      pool: "solid",
      x: 0.02,
      y: -DECK_HEIGHT - PX / 2,
      z: 0,
      size: [width + 0.04, PX, length],
      color: colors.underline,
      origin: [0, 0],
    },
  ];
}

function deckParts(entity, style) {
  const block = style.blockParts(entity);
  const parts = block ?? [
    ...plainDeckParts(entity, style),
    ...underlineParts(entity, style.colors),
  ];
  if (entity.cue === "push") parts.push(...pushCueParts(entity, style.colors));
  if (entity.motif === "stone" || entity.motif === "brake")
    parts.push(...brakeParts(entity, style.colors));
  return parts;
}

function railParts(entity, style) {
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
      color: style.colors.rail,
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
    ...posts.map((z) =>
      column(
        style.railPost ?? "metal",
        z,
        -RAIL_HEIGHT - 2 * PX,
        style.ground - entity.y,
        0.15,
        2 * PX,
      ),
    ),
  ];
}

const glowTint = new THREE.Color();

export class PlaySurfaces {
  constructor(parent, style) {
    this.style = {
      ...style,
      colors: Object.fromEntries(
        Object.entries(style.colors).map(([key, hex]) => [key, color(hex)]),
      ),
    };
    this.group = new THREE.Group();
    parent.add(this.group);
    this.pools = Object.fromEntries(
      Object.entries(POOL_CAPACITY).map(([pattern, capacity]) => [
        pattern,
        new TiledPool(
          this.group,
          style.patterns?.[pattern] ?? pattern,
          style.tiles[pattern],
          capacity,
        ),
      ]),
    );
    this.partsById = new Map();
    this.records = [];
  }

  partsFor(entity) {
    if (!this.partsById.has(entity.id))
      this.partsById.set(
        entity.id,
        entity.type === "rail"
          ? railParts(entity, this.style)
          : deckParts(entity, this.style),
      );
    return this.partsById.get(entity.id);
  }

  // entities: simulated surfaces; scroll: snapped distance, so all decks move in whole pixels
  // together; time: run time (crumbling plates shake and fall, spring pads pulse).
  sync(entities, scroll, time = 0) {
    for (const pool of Object.values(this.pools)) pool.begin();
    const live = new Set();
    const pulse = 0.5 + 0.5 * Math.sin(time * 5);
    const { glowDim, glowBright } = this.style.colors;
    glowTint.copy(glowDim).lerp(glowBright, 0.2 + 0.8 * pulse);
    for (const entity of entities) {
      live.add(entity.id);
      const pose = surfacePose(entity, scroll, time);
      if (!pose.visible) continue;
      const offsetZ = scroll - pose.at;
      for (const part of this.partsFor(entity))
        this.pools[part.pool].push(
          part,
          entity.y + pose.drop,
          offsetZ,
          part.glow ? glowTint : null,
        );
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
