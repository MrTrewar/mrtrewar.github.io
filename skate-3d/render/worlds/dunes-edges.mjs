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

function crest(random) {
  const shapes = new ShapeBuilder();
  shapes.rect(-EDGE_PERIOD / 2, -3, EDGE_PERIOD, 3.05, INK);
  for (let x = -EDGE_PERIOD / 2; x < EDGE_PERIOD / 2; x += 4 + random() * 4) {
    const width = 3 + random() * 3;
    shapes.disc(x + width / 2, 0, width / 2, INK, 10, 0, Math.PI);
    if (random() > 0.5) shapes.frond(x + width * 0.3, 0.5, 0.6 + random() * 0.6, INK, 0.7, 4);
  }
  return shapes;
}

export function dunesEdges() {
  const random = seededRandom(3131);
  // The crest sits a little lower: the round humps already rise into the view.
  return { top: fronds(random), bottom: crest(random), period: EDGE_PERIOD, bottomLift: 0.5 };
}
