// Content of the three jungle silhouette layers (far → near). Flat colours only, no edge
// highlights, so nothing here can be mistaken for a landing surface.
import { JUNGLE } from "../palettes.mjs";
import { ShapeBuilder, seededRandom } from "../shape-builder.mjs";

export const LAYER_PERIOD = 120;
const GROUND = -9;
const [FAR, MID, NEAR] = JUNGLE.silhouettes;

function trunk(shapes, x, width, top, hex, random) {
  shapes.quad({
    left: x - width / 2,
    right: x + width / 2,
    bottom: GROUND - 6,
    top,
    topLeft: x - width * 0.32,
    topRight: x + width * 0.32,
    hex,
  });
  for (let root = -1; root <= 1; root += 2) {
    shapes.quad({
      left: x + root * width * 0.5,
      right: x + root * width * 1.1,
      bottom: GROUND - 1,
      top: GROUND + 1.5 + random(),
      topLeft: x + root * width * 0.45,
      topRight: x + root * width * 0.5,
      hex,
    });
  }
}

function canopy(shapes, x, y, size, hex) {
  shapes.frond(x, y, size, hex, 1.5, 7);
  for (let side = -1; side <= 1; side += 2)
    shapes.leaf(x, y, Math.PI / 2 - side * 1.9, size * 1.1, size * 0.3, hex);
}

function vine(shapes, x, top, length, hex) {
  shapes.quad({
    left: x,
    right: x + 0.125,
    bottom: top - length,
    top,
    hex,
    sway: [1, 0],
  });
  for (let y = top - 1.5; y > top - length; y -= 1.7)
    shapes.leaf(x, y, -Math.PI / 2 + 0.6, 0.9, 0.35, hex);
}

function farLayer(random) {
  const shapes = new ShapeBuilder();
  for (let x = -LAYER_PERIOD / 2; x < LAYER_PERIOD / 2; x += 7 + random() * 5) {
    const top = 7 + random() * 3;
    trunk(shapes, x, 0.9 + random() * 0.6, top, FAR, random);
    // Crowns only on some trees, so the morning sky shows through.
    if (random() > 0.5) canopy(shapes, x, top - 0.5, 3 + random() * 1.5, FAR);
    if (random() > 0.4) vine(shapes, x + 1.6, top - 1, 5 + random() * 6, FAR);
  }
  // A near-closed crown line breaks the straight top edge of the far plane behind it.
  for (let x = -LAYER_PERIOD / 2; x < LAYER_PERIOD / 2; x += 2.2 + random() * 1.6) {
    shapes.disc(x, 7.4 + random() * 1.4, 1.3 + random() * 0.9, FAR, 9);
  }
  return shapes;
}

function stepRuin(shapes, x, tiers, width, random) {
  for (let tier = 0; tier < tiers; tier++) {
    const inset = tier * 0.55;
    shapes.rect(
      x - width / 2 + inset,
      GROUND + tier * 1.2,
      width - inset * 2,
      1.2,
      MID,
    );
  }
  const top = GROUND + tiers * 1.2;
  shapes.rect(x - 0.9, top, 1.8, 1.6, MID);
  if (random() > 0.5)
    vine(shapes, x + width / 2 - 0.6, top - 0.3, 3 + random() * 3, MID);
}

function arch(shapes, x, height, span) {
  for (const side of [-1, 1])
    shapes.rect(x + (side * span) / 2 - 0.6, GROUND, 1.2, height, MID);
  shapes.rect(x - span / 2 - 0.9, GROUND + height, span + 1.8, 1.1, MID);
  shapes.disc(
    x,
    GROUND + height,
    span / 2 - 0.6,
    MID,
    10,
    Math.PI,
    Math.PI * 2,
  );
}

function brokenColumn(shapes, x, height) {
  shapes.rect(x - 0.7, GROUND, 1.4, height, MID);
  shapes.quad({
    left: x - 0.7,
    right: x + 0.7,
    bottom: GROUND + height,
    top: GROUND + height + 0.7,
    topLeft: x - 0.7,
    topRight: x + 0.1,
    hex: MID,
  });
}

function midLayer(random) {
  const shapes = new ShapeBuilder();
  const waterfalls = [];
  let x = -LAYER_PERIOD / 2 + 4;
  let index = 0;
  while (x < LAYER_PERIOD / 2 - 8) {
    const kind = index % 4;
    if (kind === 0)
      stepRuin(
        shapes,
        x,
        4 + Math.floor(random() * 4),
        7 + random() * 4,
        random,
      );
    if (kind === 1) arch(shapes, x, 5 + random() * 3, 4 + random() * 2);
    if (kind === 2) brokenColumn(shapes, x, 3 + random() * 5);
    if (kind === 3) {
      waterfalls.push(x);
      shapes.rect(x - 3.5, GROUND, 1.6, 17, MID);
      shapes.rect(x + 1.9, GROUND, 1.6, 15, MID);
    }
    if (random() > 0.5) canopy(shapes, x + 4, 9 + random() * 4, 3.5, MID);
    x += 11 + random() * 6;
    index++;
  }
  return { shapes, waterfalls };
}

function mushroom(shapes, x, height, radius) {
  shapes.rect(x - 0.15, GROUND, 0.3, height, NEAR);
  shapes.disc(x, GROUND + height, radius, JUNGLE.mushroom, 10, 0, Math.PI);
  for (const dot of [-0.45, 0.2])
    shapes.rect(
      x + dot * radius,
      GROUND + height + radius * 0.35,
      2 / 16,
      2 / 16,
      JUNGLE.mushroomGlow,
    );
}

// Returns the shapes and the mushroom caps ({ x, y, radius } in layer units) for their halos.
function nearLayer(random) {
  const shapes = new ShapeBuilder();
  const mushrooms = [];
  shapes.rect(-LAYER_PERIOD / 2, GROUND - 8, LAYER_PERIOD, 8.4, NEAR);
  for (
    let x = -LAYER_PERIOD / 2;
    x < LAYER_PERIOD / 2;
    x += 2.4 + random() * 2.5
  ) {
    shapes.frond(x, GROUND, 2.2 + random() * 2.2, NEAR, 1.3, 5);
    if (random() > 0.82) {
      const height = 0.9 + random() * 0.8;
      const radius = 0.6 + random() * 0.4;
      mushroom(shapes, x + 1, height, radius);
      mushrooms.push({ x: x + 1, y: GROUND + height + radius * 0.35, radius });
    }
  }
  for (
    let x = -LAYER_PERIOD / 2 + 9;
    x < LAYER_PERIOD / 2;
    x += 24 + random() * 10
  ) {
    const top = 10 + random() * 4;
    trunk(shapes, x, 1.3, top, NEAR, random);
    canopy(shapes, x, top - 0.4, 4.5, NEAR);
  }
  return { shapes, mushrooms };
}

export function buildSilhouettes(seed = 911) {
  const random = seededRandom(seed);
  const mid = midLayer(random);
  const far = farLayer(random);
  const near = nearLayer(random);
  return {
    far,
    mid: mid.shapes,
    near: near.shapes,
    waterfalls: mid.waterfalls,
    mushrooms: near.mushrooms,
  };
}
