// Course blocks of phase 5 in the jungle (spec 4.1, diorama rule of phase 1): readable before
// the take-off. Kicker: plank ramp tilted up with a gold lip and a dark wedge under it. Slope:
// stone deck tilted down. Crumbling plate: pale stone with dark cracks. Mushroom: violet cap
// with glowing spots (pulse, see jungle-surfaces.mjs) on a pale stem. Moving roof: a plank raft
// hanging from two vines.
import { JUNGLE } from "../palettes.mjs";
import { moverDrawn } from "../../sim/surfaces.mjs";
import {
  DECK_HEIGHT,
  EDGE_HEIGHT,
  PX,
  RIVER_Y,
  color,
  facePart,
  solid,
  supportParts,
  tiltedDeck,
} from "./jungle-parts.mjs";

const LIP = color(JUNGLE.rail);
const WEDGE = color(JUNGLE.tiles.support[1]);
const CRACK = color(JUNGLE.tiles.support[2]);
const CAP = color(JUNGLE.mushroom);
const STEM = color("#e8dcb8");
const VINE = color("#3f6b3a");
const GILLS = color("#4a3a8a");
const RUBBLE = color(JUNGLE.tiles.stone[1]);
// Glowing spots on the cap front: [height, z share of the half length, size in px].
const GLOW_SPOTS = Object.freeze([
  [-0.18, -0.7, 6],
  [-0.3, -0.25, 8],
  [-0.15, 0.2, 5],
  [-0.32, 0.6, 7],
]);
// Cracks through the whole deck front: [z share of the length, zigzag of px offsets].
const CRACKS = Object.freeze([
  [-0.3, [0, 2, -1, 1]],
  [0.05, [1, -1, 2, 0]],
  [0.33, [-1, 1, 0, 2]],
]);
const RUBBLE_BITS = Object.freeze([-0.38, -0.12, 0.2, 0.41]);
const WEDGE_SLATS = 5;
const VINE_TOP = 14;

const rise = (entity) => (entity.endY ?? entity.y) - entity.y;
// Height of the tilted top at z, relative to the entity top (near end +z at 0).
const topAt = (entity) => (z) => rise(entity) * (0.5 - z / entity.length);

function kickerParts(entity) {
  const { length, width } = entity;
  const height = rise(entity);
  const slats = Array.from({ length: WEDGE_SLATS }, (_, index) => {
    const z = length / 2 - ((index + 0.5) * length) / WEDGE_SLATS;
    const top = topAt(entity)(z) - DECK_HEIGHT;
    return solid(
      -0.05,
      top / 2 - DECK_HEIGHT / 2,
      z,
      [width * 0.7, Math.max(PX, top + DECK_HEIGHT), length / WEDGE_SLATS - PX],
      WEDGE,
    );
  });
  return [
    ...tiltedDeck(entity, height, "planks"),
    ...slats,
    // Gold lip at the far (high) end: the take-off edge.
    solid(
      0.04,
      height - EDGE_HEIGHT,
      -length / 2 + 2 * PX,
      [width + 0.1, 3 * PX, 4 * PX],
      LIP,
    ),
    ...supportParts(entity, [-length / 2 + 0.3], 1, topAt(entity)),
  ];
}

function slopeParts(entity) {
  const { length } = entity;
  return [
    ...tiltedDeck(entity, rise(entity), "stone"),
    ...supportParts(entity, [length * 0.4, -length * 0.4], 1, topAt(entity)),
  ];
}

function crumbleParts(entity) {
  const { length, width } = entity;
  const parts = [
    {
      pool: "stone",
      x: 0,
      y: -DECK_HEIGHT / 2,
      z: 0,
      size: [width, DECK_HEIGHT, length],
      origin: [length / 2, -DECK_HEIGHT / 2],
      color: "#d9cfb0",
    },
    solid(0.02, -EDGE_HEIGHT / 2, 0, [width + 0.04, EDGE_HEIGHT, length], color(JUNGLE.edge)),
  ];
  // Each crack: four 3-px segments down the front, shifted sideways like a zigzag, and a bite
  // out of the top edge above it.
  for (const [share, zigzag] of CRACKS) {
    zigzag.forEach((shift, index) =>
      parts.push(facePart(width, -(1.5 + index * 3) * PX, share * length + shift * PX, 3 * PX, 2 * PX, CRACK)),
    );
    parts.push(facePart(width, -PX, share * length, 2 * PX, 5 * PX, CRACK));
  }
  // Loose bits hanging under the plate.
  for (const share of RUBBLE_BITS)
    parts.push(solid(0, -DECK_HEIGHT - 1.5 * PX, share * length, [width * 0.5, 3 * PX, 3 * PX], RUBBLE));
  return parts;
}

// Cap as a flat dome: top layer, a drooping rim on both ends, dark gills under it; the stem
// with a ring goes down to the river.
function mushroomParts(entity) {
  const { length, width } = entity;
  const stemHeight = -0.9 - (RIVER_Y - entity.y);
  const stemWidth = Math.min(1.4, length * 0.35);
  const parts = [
    solid(0, -0.3, 0, [width, 0.6, length], CAP),
    ...[-1, 1].map((end) => solid(0, -0.55, end * (length / 2 + 0.12), [width * 0.92, 0.5, 0.3], CAP)),
    solid(0, -0.7, 0, [width * 0.8, 0.2, length * 0.9], GILLS),
    solid(-0.1, -0.8 - stemHeight / 2, 0, [0.8, stemHeight, stemWidth], STEM),
    solid(-0.05, -1.5, 0, [0.9, 0.18, stemWidth + 0.35], STEM),
    solid(0.02, -EDGE_HEIGHT / 2, 0, [width + 0.04, EDGE_HEIGHT, length], color(JUNGLE.mushroomGlow), { glow: true }),
  ];
  for (const [y, share, size] of GLOW_SPOTS)
    parts.push({ ...facePart(width, y, share * (length / 2), size * PX, size * PX, color(JUNGLE.mushroomGlow)), glow: true });
  return parts;
}

// The raft is drawn with its drawn length (constant); its place moves (sync uses moverDrawn).
function moverParts(entity) {
  const { length } = moverDrawn(entity, entity.at);
  const { width } = entity;
  const ropes = [-1, 1].map((end) =>
    solid(
      -0.2,
      VINE_TOP / 2,
      end * (length / 2 - 0.3),
      [2 * PX, VINE_TOP, 2 * PX],
      VINE,
    ),
  );
  return [
    {
      pool: "planks",
      x: 0,
      y: -DECK_HEIGHT / 2,
      z: 0,
      size: [width, DECK_HEIGHT, length],
      origin: [length / 2, -DECK_HEIGHT / 2],
    },
    solid(
      0.02,
      -EDGE_HEIGHT / 2,
      0,
      [width + 0.04, EDGE_HEIGHT, length],
      color(JUNGLE.edge),
    ),
    solid(
      0.02,
      -DECK_HEIGHT - PX,
      0,
      [width * 0.8, 2 * PX, length - 0.4],
      WEDGE,
    ),
    ...ropes,
  ];
}

const BLOCK_PARTS = Object.freeze({
  kicker: kickerParts,
  slope: slopeParts,
  crumble: crumbleParts,
  mushroom: mushroomParts,
  mover: moverParts,
});

// Parts of a block surface, or null for the classic decks.
export const blockParts = (entity) =>
  BLOCK_PARTS[entity.motif]?.(entity) ?? null;
