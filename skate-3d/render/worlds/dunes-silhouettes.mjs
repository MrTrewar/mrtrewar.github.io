// Content of the three Pharaoh Dunes silhouette layers (far → near), spec 6.2: big pyramids and
// low dunes against the evening sun, a middle row of dune waves, small pyramids, obelisks and
// palms, a near row of temple ruins with columns, a sphinx and braziers whose fire glows. Flat
// colours only, no edge lines, so nothing reads as a landing surface.
import { DUNES } from "../palettes.mjs";
import { ShapeBuilder, seededRandom } from "../shape-builder.mjs";

export const DUNES_PERIOD = 128;
export const SAND_TOP = -9.2;
const GROUND = -9;
const PX = 1 / 16;
const [FAR, MID, NEAR] = DUNES.silhouettes;
const FIRE = "#ffb347";

function pyramid(shapes, x, base, width, height, hex) {
  shapes.triangle(
    [x - width / 2, base, 0],
    [x + width / 2, base, 0],
    [x, base + height, 0],
    hex,
  );
}

// A dune hump: thin pieces whose tops follow a sine.
function dune(shapes, x, width, height, hex) {
  const pieces = 10;
  const top = (t) => GROUND + Math.sin(t * Math.PI) * height;
  for (let piece = 0; piece < pieces; piece++) {
    const left = [x + (piece / pieces) * width, top(piece / pieces), 0];
    const right = [x + ((piece + 1) / pieces) * width, top((piece + 1) / pieces), 0];
    const low = [left[0], GROUND - 2, 0];
    const lowRight = [right[0], GROUND - 2, 0];
    shapes.triangle(low, lowRight, right, hex);
    shapes.triangle(low, right, left, hex);
  }
}

function palm(shapes, x, height, hex) {
  shapes.quad({
    left: x - 0.18,
    right: x + 0.18,
    bottom: GROUND - 1,
    top: GROUND + height,
    topLeft: x + 0.15,
    topRight: x + 0.4,
    hex,
  });
  const crown = [x + 0.28, GROUND + height];
  for (const angle of [0.3, 0.9, 1.6, 2.3, 2.85])
    shapes.leaf(crown[0], crown[1], angle, 2.1, 0.45, hex);
}

function obelisk(shapes, x, height, hex) {
  shapes.quad({
    left: x - 0.45,
    right: x + 0.45,
    bottom: GROUND - 1,
    top: GROUND + height,
    topLeft: x - 0.3,
    topRight: x + 0.3,
    hex,
  });
  pyramid(shapes, x, GROUND + height, 0.6, 0.5, hex);
}

function farLayer(random) {
  const shapes = new ShapeBuilder();
  let pyramids = 0;
  for (
    let x = -DUNES_PERIOD / 2;
    x < DUNES_PERIOD / 2;
    x += 22 + random() * 14
  ) {
    const width = 14 + random() * 8;
    pyramid(shapes, x, GROUND - 1, width, width * 0.62, FAR);
    if (random() > 0.4)
      pyramid(
        shapes,
        x + width * 0.6,
        GROUND - 1,
        width * 0.55,
        width * 0.34,
        FAR,
      );
    pyramids++;
  }
  for (let x = -DUNES_PERIOD / 2; x < DUNES_PERIOD / 2; x += 9 + random() * 6)
    dune(shapes, x, 12 + random() * 6, 1 + random() * 1.2, FAR);
  return { shapes, pyramids };
}

function midLayer(random) {
  const shapes = new ShapeBuilder();
  let obelisks = 0;
  let pyramids = 0;
  for (let x = -DUNES_PERIOD / 2; x < DUNES_PERIOD / 2; x += 8 + random() * 5)
    dune(shapes, x, 10 + random() * 6, 1.6 + random() * 1.8, MID);
  for (
    let x = -DUNES_PERIOD / 2;
    x < DUNES_PERIOD / 2 - 6;
    x += 12 + random() * 10
  ) {
    const kind = random();
    if (kind < 0.35) {
      pyramid(shapes, x, GROUND - 1, 7 + random() * 3, 4.6, MID);
      pyramids++;
    } else if (kind < 0.7) {
      obelisk(shapes, x, 5 + random() * 2.5, MID);
      obelisks++;
    } else palm(shapes, x, 4 + random() * 1.5, MID);
  }
  return { shapes, obelisks, pyramids };
}

function column(shapes, x, height, broken) {
  shapes.rect(x - 0.45, GROUND - 1, 0.9, height + 1, NEAR);
  if (broken) {
    shapes.triangle(
      [x - 0.45, GROUND + height, 0],
      [x + 0.45, GROUND + height, 0],
      [x + 0.45, GROUND + height + 0.4, 0],
      NEAR,
    );
    return;
  }
  shapes.rect(x - 0.7, GROUND + height, 1.4, 0.35, NEAR);
  shapes.quad({
    left: x - 0.45,
    right: x + 0.45,
    bottom: GROUND + height - 0.6,
    top: GROUND + height,
    topLeft: x - 0.65,
    topRight: x + 0.65,
    hex: NEAR,
  });
}

function sphinx(shapes, x) {
  shapes.rect(x, GROUND - 1, 4.2, 2.1, NEAR);
  shapes.rect(x + 2.6, GROUND + 1.1, 1.4, 1.6, NEAR);
  shapes.quad({
    left: x + 2.4,
    right: x + 4.2,
    bottom: GROUND + 1.4,
    top: GROUND + 2.4,
    topLeft: x + 2.7,
    topRight: x + 3.9,
    hex: NEAR,
  });
  shapes.rect(x + 3.8, GROUND + 1, 0.8, 0.4, NEAR);
}

function brazier(shapes, x, glows) {
  shapes.rect(x - 0.1, GROUND - 1, 0.2, 2.6, NEAR);
  shapes.quad({
    left: x - 0.35,
    right: x + 0.35,
    bottom: GROUND + 1.6,
    top: GROUND + 1.95,
    topLeft: x - 0.5,
    topRight: x + 0.5,
    hex: NEAR,
  });
  shapes.rect(x - 0.25, GROUND + 1.95, 0.5, 3 * PX, FIRE, [0, 0.4]);
  shapes.triangle(
    [x - 0.2, GROUND + 2.1, 0.4],
    [x + 0.2, GROUND + 2.1, 0.4],
    [x, GROUND + 2.6, 1],
    FIRE,
  );
  glows.push({ layer: "near", x, y: GROUND + 2.2, size: 1.8, color: FIRE });
}

function nearLayer(random, glows) {
  const shapes = new ShapeBuilder();
  let sphinxes = 0;
  for (
    let x = -DUNES_PERIOD / 2;
    x < DUNES_PERIOD / 2 - 10;
    x += 14 + random() * 8
  ) {
    const kind = random();
    if (kind < 0.45) {
      // Temple ruin: a row of columns, some broken, a lintel over the whole ones.
      const count = 3 + Math.floor(random() * 3);
      const height = 4 + random() * 1.5;
      for (let index = 0; index < count; index++)
        column(shapes, x + index * 1.8, height, random() > 0.7);
      shapes.rect(x - 0.7, GROUND + height + 0.35, 2 * 1.8 + 1.4, 0.5, NEAR);
    } else if (kind < 0.7) {
      sphinx(shapes, x);
      sphinxes++;
    } else palm(shapes, x, 3.5 + random(), NEAR);
    brazier(shapes, x + 8.5, glows);
  }
  return { shapes, sphinxes };
}

export function buildDunesSilhouettes() {
  const random = seededRandom(1323);
  const glows = [];
  const far = farLayer(random);
  const mid = midLayer(random);
  const near = nearLayer(random, glows);
  return {
    far: far.shapes,
    mid: mid.shapes,
    near: near.shapes,
    glows,
    landmarks: {
      pyramids: far.pyramids + mid.pyramids,
      obelisks: mid.obelisks,
      sphinxes: near.sphinxes,
    },
  };
}
