// Play layer of Neon District (spec 6.2): steel roof plates with a cyan edge line, dark girders
// down to the wet street, pink rails. Spring pad: a pink pad on a steel coil (pulses like the
// jungle mushroom). Moving roof: a cable car with lit windows hanging from two hangers.
import { moverDrawn } from "../../sim/surfaces.mjs";
import { NEON } from "../palettes.mjs";
import { blockKit } from "./block-kit.mjs";
import { DECK_HEIGHT, EDGE_HEIGHT, PX, color, solid } from "./jungle-parts.mjs";

const GROUND = -9.3;
const COIL = color("#c8d6ec");
const BASE = color(NEON.tiles.support[1]);
const PAD = color(NEON.spring);
const CAR_BODY = color("#3a4a78");
const CAR_DARK = color(NEON.tiles.support[2]);
const WINDOW = color(NEON.windows[0]);
const HANGER_TOP = 14;
const COIL_TURNS = 4;

// Pad, a coil of alternating bars, a base plate and a girder down to the street.
function spring(entity) {
  const { length, width } = entity;
  const coilWidth = Math.min(1.6, length * 0.4);
  const parts = [
    solid(0, -0.2, 0, [width, 0.4, length], PAD),
    solid(0.02, -EDGE_HEIGHT / 2, 0, [width + 0.04, EDGE_HEIGHT, length], PAD, { glow: true }),
    solid(0.03, -0.25, 0, [width + 0.06, 2 * PX, length * 0.8], PAD, { glow: true }),
  ];
  for (let turn = 0; turn < COIL_TURNS; turn++) {
    const y = -0.5 - turn * 0.22;
    const shift = (turn % 2 ? 1 : -1) * 2 * PX;
    parts.push(solid(-0.05, y, shift, [width * 0.6, 2 * PX, coilWidth], COIL));
  }
  const baseY = -0.5 - COIL_TURNS * 0.22;
  const columnHeight = baseY - (GROUND - entity.y);
  parts.push(
    solid(-0.05, baseY - PX, 0, [width * 0.7, 3 * PX, coilWidth + 0.4], BASE),
    solid(-0.1, baseY - columnHeight / 2, 0, [0.6, columnHeight, 0.5], CAR_DARK),
  );
  return parts;
}

function mover(entity, style) {
  const { length } = moverDrawn(entity, entity.at);
  const { width } = entity;
  const windows = [];
  for (let z = -length / 2 + 0.5; z < length / 2 - 0.4; z += 0.9)
    windows.push(solid(0.05, -0.75, z, [width + 0.1, 5 * PX, 0.5], WINDOW));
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
    solid(-0.05, -1.0, 0, [width * 0.9, 1.0, length - 0.2], CAR_BODY),
    ...windows,
    solid(0, -1.55, 0, [width * 0.8, 2 * PX, length - 0.6], CAR_DARK),
    ...[-1, 1].map((end) =>
      solid(-0.2, HANGER_TOP / 2, end * (length / 2 - 0.5), [2 * PX, HANGER_TOP, 2 * PX], CAR_DARK),
    ),
  ];
}

export const NEON_STYLE = Object.freeze({
  tiles: NEON.tiles,
  patterns: { stone: "plate", planks: "grate" },
  colors: {
    edge: NEON.edge,
    rail: NEON.rail,
    precision: NEON.precisionMark,
    push: NEON.pushMark,
    brake: NEON.brakeMark,
    glowDim: NEON.spring,
    glowBright: NEON.springGlow,
  },
  ground: GROUND,
  cap: color(NEON.tiles.support[2]),
  deckPool: (motif) => (motif === "rest" ? "planks" : "stone"),
  blockParts: blockKit({
    kickerPool: "stone",
    slopePool: "stone",
    edge: NEON.edge,
    lip: NEON.rail,
    wedge: NEON.tiles.support[1],
    crack: "#1d2540",
    // Cracked glass plate: pale cyan.
    crumble: { pool: "planks", tint: "#bfe9f0" },
    rubble: "#7fb8c8",
    ground: GROUND,
    cap: NEON.tiles.support[2],
    spring,
    mover,
  }),
});
