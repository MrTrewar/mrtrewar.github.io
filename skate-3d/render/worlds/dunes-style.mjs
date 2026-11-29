// Play layer of Pharaoh Dunes (spec 6.2): sunlit sandstone decks with a turquoise edge line,
// stone columns down to the sand, gold rails. Spring pad: a turquoise slab with a gold sun disc
// on gold springs. Moving roof: a sandstone slab hanging from two ropes. Push arrows get a dark
// outline: orange alone would not stand out from the bright sand.
import { moverDrawn } from "../../sim/surfaces.mjs";
import { DUNES } from "../palettes.mjs";
import { blockKit } from "./block-kit.mjs";
import { DECK_HEIGHT, EDGE_HEIGHT, PX, color, facePart, solid } from "./jungle-parts.mjs";

const GROUND = -9.3;
const SLAB = color(DUNES.spring);
const GOLD = color(DUNES.rail);
const STONE = color(DUNES.tiles.support[0]);
const ROPE = color("#6d3a2c");
const SPRINGS = 3;

// Sun disc on the slab front: rows of a pixel circle, [height, half width] in px.
const SUN_ROWS = Object.freeze([[3, 1], [2, 2], [1, 3], [0, 3], [-1, 3], [-2, 2], [-3, 1]]);

function spring(entity) {
  const { length, width } = entity;
  const parts = [
    solid(0, -0.25, 0, [width, 0.5, length], SLAB),
    solid(0.02, -EDGE_HEIGHT / 2, 0, [width + 0.04, EDGE_HEIGHT, length], SLAB, { glow: true }),
  ];
  for (const [row, half] of SUN_ROWS)
    parts.push({ ...facePart(width, -0.25 + row * PX, 0, PX, (half * 2 + 1) * PX, GOLD), x: 0.06 });
  // Gold springs as stacked short bars, then a sandstone column to the sand.
  [-0.3, 0, 0.3].slice(0, SPRINGS).forEach((share) => {
    for (let turn = 0; turn < 4; turn++)
      parts.push(solid(-0.05, -0.6 - turn * 0.2, share * length + (turn % 2 ? PX : -PX), [width * 0.5, 2 * PX, 0.35], GOLD));
  });
  const baseY = -1.4;
  const columnHeight = baseY - (GROUND - entity.y);
  parts.push(
    solid(-0.05, baseY - PX, 0, [width * 0.8, 3 * PX, length * 0.9], STONE),
    solid(-0.1, baseY - columnHeight / 2, 0, [0.8, columnHeight, 0.9], STONE),
  );
  return parts;
}

function mover(entity, style) {
  const { length } = moverDrawn(entity, entity.at);
  const { width } = entity;
  return [
    {
      pool: "stone",
      x: 0,
      y: -DECK_HEIGHT / 2,
      z: 0,
      size: [width, DECK_HEIGHT, length],
      origin: [length / 2, -DECK_HEIGHT / 2],
    },
    solid(0.02, -EDGE_HEIGHT / 2, 0, [width + 0.04, EDGE_HEIGHT, length], style.edge),
    solid(0.02, -DECK_HEIGHT - PX, 0, [width * 0.8, 2 * PX, length - 0.4], color(DUNES.tiles.support[2])),
    ...[-1, 1].map((end) => solid(-0.2, 7, end * (length / 2 - 0.3), [2 * PX, 14, 2 * PX], ROPE)),
  ];
}

export const DUNES_STYLE = Object.freeze({
  tiles: DUNES.tiles,
  patterns: { stone: "sandstone", planks: "brick" },
  colors: {
    edge: DUNES.edge,
    rail: DUNES.rail,
    precision: DUNES.precisionMark,
    push: DUNES.pushMark,
    pushOutline: DUNES.pushOutline,
    brake: DUNES.brakeMark,
    // The evening sky behind the decks is nearly as bright as the sandstone.
    underline: "#7a3d52",
    glowDim: DUNES.spring,
    glowBright: DUNES.springGlow,
  },
  ground: GROUND,
  cap: color(DUNES.tiles.support[2]),
  deckPool: (motif) => (motif === "rest" ? "planks" : "stone"),
  blockParts: blockKit({
    kickerPool: "stone",
    slopePool: "stone",
    edge: DUNES.edge,
    lip: DUNES.rail,
    wedge: DUNES.tiles.support[1],
    crack: "#5e3a2c",
    // Crumbling mud brick: darker, redder than the sandstone.
    crumble: { pool: "planks", tint: "#e0a878" },
    rubble: DUNES.tiles.support[1],
    ground: GROUND,
    cap: DUNES.tiles.support[2],
    spring,
    mover,
  }),
});
