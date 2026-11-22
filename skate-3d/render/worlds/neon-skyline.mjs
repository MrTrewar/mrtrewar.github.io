// Content of the three Neon District silhouette layers (far → near), spec 6.2: towers with
// antennas and a few dim windows, a middle row of blocks with lit windows, sign boards and the
// viaduct of the elevated train, a near row of shopfronts with vertical signs, awnings and
// street lamps. The signs light the wet street below them (reflection). Dark decoration only:
// nothing has an edge line, so nothing reads as a landing surface.
import * as THREE from "three";

import { WORLD_TEXTS } from "../../i18n/worlds.de.mjs";
import { NEON } from "../palettes.mjs";
import { ShapeBuilder, seededRandom } from "../shape-builder.mjs";
import { addReflection, addSign, signSize } from "./sign-shapes.mjs";

export const NEON_PERIOD = 120;
export const STREET_TOP = -9.2;
export const VIADUCT_Y = -2.6;
const GROUND = -9;
const PX = 1 / 16;
const [FAR, MID, NEAR] = NEON.silhouettes;
const DIM_WINDOW = "#2b3770";

const dim = (hex, share) =>
  `#${new THREE.Color(hex).lerp(new THREE.Color(NEON.street[1]), share).getHexString()}`;

function windows(shapes, left, bottom, width, height, random, lit, tones) {
  for (let y = bottom + 0.5; y < bottom + height - 0.6; y += 0.75)
    for (let x = left + 0.3; x < left + width - 0.4; x += 0.6)
      if (random() < lit)
        shapes.rect(
          x,
          y,
          3 * PX,
          4 * PX,
          tones[Math.floor(random() * tones.length)],
        );
}

// Every layer has a closed base band: the layers rise with the camera (parallax), and the sky
// must never show at street level between the buildings.
function baseBand(shapes, top, hex) {
  shapes.rect(-NEON_PERIOD / 2, GROUND - 3, NEON_PERIOD, top - GROUND + 3, hex);
}

function farLayer(random) {
  const shapes = new ShapeBuilder();
  baseBand(shapes, GROUND + 3, FAR);
  // Sparse, so the far plane (the old level-2 city) shows between the towers.
  for (let x = -NEON_PERIOD / 2; x < NEON_PERIOD / 2; x += 7 + random() * 6) {
    const width = 2 + random() * 2;
    const top = 1 + random() * 7;
    shapes.rect(x, GROUND - 2, width, top - GROUND + 2, FAR);
    if (random() > 0.5)
      shapes.rect(x + width * 0.25, top, width * 0.5, 0.6, FAR);
    if (random() > 0.55)
      shapes.rect(x + width / 2, top, PX * 2, 2 + random() * 2, FAR);
    windows(shapes, x, GROUND, width, top - GROUND, random, 0.08, [DIM_WINDOW]);
  }
  return shapes;
}

function viaduct(shapes) {
  shapes.rect(-NEON_PERIOD / 2, VIADUCT_Y - 0.5, NEON_PERIOD, 0.5, MID);
  shapes.rect(
    -NEON_PERIOD / 2,
    VIADUCT_Y - 0.6,
    NEON_PERIOD,
    PX,
    NEON.silhouettes[2],
  );
  for (let x = -NEON_PERIOD / 2; x < NEON_PERIOD / 2; x += 8) {
    shapes.quad({
      left: x,
      right: x + 0.8,
      bottom: GROUND - 2,
      top: VIADUCT_Y - 0.5,
      topLeft: x - 0.3,
      topRight: x + 1.1,
      hex: MID,
    });
  }
}

function midLayer(random, glows) {
  const shapes = new ShapeBuilder();
  baseBand(shapes, GROUND + 2, MID);
  const signs = WORLD_TEXTS.neonSigns;
  let signIndex = 0;
  for (
    let x = -NEON_PERIOD / 2;
    x < NEON_PERIOD / 2 - 4;
    x += 6.5 + random() * 3
  ) {
    const width = 3.2 + random() * 2;
    const top = -1 + random() * 4;
    shapes.rect(x, GROUND - 2, width, top - GROUND + 2, MID);
    shapes.rect(x - 0.2, top, width + 0.4, 0.25, MID);
    windows(shapes, x, GROUND, width, top - GROUND, random, 0.22, [
      ...NEON.windows.slice(0, 1),
      DIM_WINDOW,
      DIM_WINDOW,
    ]);
    if (random() > 0.55) continue;
    const text = signs[signIndex++ % signs.length];
    const color = NEON.neon[signIndex % NEON.neon.length];
    const size = signSize(text);
    const sign = addSign(
      shapes,
      text,
      x + (width - size.width) / 2,
      top - 0.5 - random() * 2,
      color,
    );
    glows.push({
      layer: "mid",
      x: sign.x,
      y: sign.y,
      size: sign.width * 1.1,
      color,
    });
  }
  viaduct(shapes);
  return shapes;
}

function lamp(shapes, reflection, x, glows) {
  shapes.rect(x, GROUND - 1, 2 * PX, 3.6, NEAR);
  shapes.rect(x - 0.4, GROUND + 2.5, 0.5, 2 * PX, NEAR);
  shapes.rect(x - 0.45, GROUND + 2.38, 4 * PX, 2 * PX, NEON.windows[0]);
  glows.push({
    layer: "near",
    x: x - 0.33,
    y: GROUND + 2.3,
    size: 1.6,
    color: NEON.windows[0],
  });
  addReflection(
    reflection,
    { x: x - 0.33, width: 0.25 },
    STREET_TOP,
    dim(NEON.windows[0], 0.45),
    5,
  );
}

function shopfront(shapes, reflection, x, width, top, random, glows, tower) {
  shapes.rect(x, GROUND - 2, width, top - GROUND + 2, NEAR);
  // Awning and shop window.
  const awning = NEON.neon[Math.floor(random() * NEON.neon.length)];
  shapes.rect(x + 0.3, GROUND + 1.3, width - 0.6, 3 * PX, awning);
  shapes.rect(x + 0.5, GROUND + 0.1, width - 1, 1.1, dim(awning, 0.75));
  addReflection(
    reflection,
    { x: x + width / 2, width: width - 1 },
    STREET_TOP,
    dim(awning, 0.55),
  );
  // Fire escape: stacked landings with a ladder.
  if (random() > 0.5)
    for (let y = GROUND + 2.6; y < top - 0.8; y += 1.4) {
      shapes.rect(x + 0.3, y, width * 0.5, 2 * PX, NEON.street[2]);
      shapes.rect(x + 0.4, y, PX, 1.4, NEON.street[2]);
    }
  if (!tower) return;
  const color = NEON.neon[(Math.floor(x) + 4) % NEON.neon.length];
  const sign = addSign(shapes, tower, x + width - 0.3, top - 0.4, color, {
    vertical: true,
  });
  glows.push({
    layer: "near",
    x: sign.x,
    y: sign.y,
    size: sign.height * 0.9,
    color,
  });
  addReflection(reflection, sign, STREET_TOP, dim(color, 0.4), 10);
}

function nearLayer(random, glows) {
  const shapes = new ShapeBuilder();
  const reflection = new ShapeBuilder();
  baseBand(shapes, GROUND + 0.4, NEAR);
  const towers = WORLD_TEXTS.neonTowers;
  let index = 0;
  for (
    let x = -NEON_PERIOD / 2;
    x < NEON_PERIOD / 2 - 6;
    x += 7 + random() * 5
  ) {
    const width = 3 + random() * 2;
    const top = -5 + random() * 2.5;
    const tower = index % 2 === 0 ? towers[(index / 2) % towers.length] : null;
    shopfront(shapes, reflection, x, width, top, random, glows, tower);
    lamp(shapes, reflection, x + width + 1.2 + random(), glows);
    index++;
  }
  return { shapes, reflection };
}

export function buildNeonSkyline() {
  const random = seededRandom(2077);
  const glows = [];
  const far = farLayer(random);
  const mid = midLayer(random, glows);
  const { shapes: near, reflection } = nearLayer(random, glows);
  return { far, mid, near, reflection, glows };
}
