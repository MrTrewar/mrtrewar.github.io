// Overlay edges of Pharaoh Dunes: palm fronds hanging in at the top, a dune crest with dry grass
// tufts at the bottom (near-black violet, DUNES.foreground).
import { DUNES } from "../palettes.mjs";
import { ShapeBuilder, seededRandom } from "../shape-builder.mjs";

export const EDGE_PERIOD = 60;
const INK = DUNES.foreground;

function fronds(random) {
  const shapes = new ShapeBuilder();
  shapes.rect(-EDGE_PERIOD / 2, 0, EDGE_PERIOD, 1.2, INK);
  for (let x = -EDGE_PERIOD / 2; x < EDGE_PERIOD / 2; x += 9 + random() * 8) {
    const hang = 1.4 + random() * 1.8;
    for (let leaf = 0; leaf < 5; leaf++)
      shapes.leaf(x + leaf * 0.35, 0, -Math.PI / 2 + (leaf - 2) * 0.45, hang, hang * 0.22, INK);
  }
  return shapes;
}

// A low sand ridge (at most 0.8 units, periodic over EDGE_PERIOD) with dry grass tufts. Until
// 2026-11-27 it was a row of half discs 3–6 units wide that read as dark balls at 844×390.
const RIDGE_STEP = 0.5;
const ridgeTop = (x) => {
  const turn = ((x + EDGE_PERIOD / 2) / EDGE_PERIOD) * Math.PI * 2;
  return 0.4 + 0.25 * Math.sin(turn * 3) + 0.15 * Math.sin(turn * 7 + 1);
};

function crest(random) {
  const shapes = new ShapeBuilder();
  shapes.rect(-EDGE_PERIOD / 2, -3, EDGE_PERIOD, 3.05, INK);
  for (let x = -EDGE_PERIOD / 2; x < EDGE_PERIOD / 2; x += RIDGE_STEP) {
    const right = x + RIDGE_STEP;
    shapes.triangle([x, 0, 0], [right, 0, 0], [right, ridgeTop(right), 0], INK);
    shapes.triangle([x, 0, 0], [right, ridgeTop(right), 0], [x, ridgeTop(x), 0], INK);
  }
  for (let x = -EDGE_PERIOD / 2; x < EDGE_PERIOD / 2; x += 2.5 + random() * 3)
    shapes.frond(x, ridgeTop(x) - 0.1, 0.5 + random() * 0.6, INK, 0.7, 4);
  return shapes;
}

export function dunesEdges() {
  const random = seededRandom(3131);
  return { top: fronds(random), bottom: crest(random), period: EDGE_PERIOD, bottomLift: 0.6 };
}
