// Overlay edges of Neon District: sagging power cables and the undersides of hanging signs at
// the top, a street railing with bollards at the bottom (near-black, NEON.foreground).
import { NEON } from "../palettes.mjs";
import { ShapeBuilder, seededRandom } from "../shape-builder.mjs";

export const EDGE_PERIOD = 60;
const PX = 1 / 16;
const INK = NEON.foreground;

function cables(random) {
  const shapes = new ShapeBuilder();
  shapes.rect(-EDGE_PERIOD / 2, 0, EDGE_PERIOD, 1.2, INK);
  for (let x = -EDGE_PERIOD / 2; x < EDGE_PERIOD / 2; x += 6 + random() * 6) {
    const span = 5 + random() * 4;
    const sag = 0.6 + random() * 0.8;
    // A cable as short flat pieces along a parabola, one pixel thick.
    for (let piece = 0; piece < 12; piece++) {
      const t = piece / 12;
      const y = -4 * sag * t * (1 - t);
      shapes.rect(x + t * span, y - PX, span / 12 + PX, 2 * PX, INK, [0.4, 0.4]);
    }
    if (random() > 0.5) shapes.rect(x + span * 0.5 - 0.6, -2.4 - random(), 1.2, 2.2, INK);
  }
  return shapes;
}

function railing(random) {
  const shapes = new ShapeBuilder();
  shapes.rect(-EDGE_PERIOD / 2, -3, EDGE_PERIOD, 3.05, INK);
  shapes.rect(-EDGE_PERIOD / 2, 0.7, EDGE_PERIOD, 2 * PX, INK);
  for (let x = -EDGE_PERIOD / 2; x < EDGE_PERIOD / 2; x += 1.5) shapes.rect(x, 0, 2 * PX, 0.75, INK);
  for (let x = -EDGE_PERIOD / 2; x < EDGE_PERIOD / 2; x += 7 + random() * 5) {
    shapes.rect(x, 0, 0.35, 1.3, INK);
    shapes.disc(x + 0.175, 1.3, 0.175, INK, 6, 0, Math.PI);
  }
  return shapes;
}

export function neonEdges() {
  const random = seededRandom(909);
  return { top: cables(random), bottom: railing(random), period: EDGE_PERIOD };
}
