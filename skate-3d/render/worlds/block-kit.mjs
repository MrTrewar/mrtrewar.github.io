// Course blocks of Neon District and Pharaoh Dunes (phase 5 part 2, spec 4.1): the same reading
// as in the jungle (render/worlds/jungle-blocks.mjs), drawn in the world's own materials.
// Kicker: ramp tilted up with a lip in the rail colour and a dark wedge under it. Slope: deck
// tilted down. Crumbling plate: pale deck with dark cracks and loose bits under it. The spring
// pad and the moving roof differ per world, so the world passes them as functions.
//   style: { kickerPool, slopePool, edge, lip, wedge, crack, crumble: { pool, tint }, rubble,
//            ground, cap, spring(entity, helpers), mover(entity, helpers) }
import {
  DECK_HEIGHT,
  EDGE_HEIGHT,
  PX,
  color,
  facePart,
  solid,
  supportParts,
  tiltedDeck,
} from "./jungle-parts.mjs";

const CRACKS = Object.freeze([
  [-0.3, [0, 2, -1, 1]],
  [0.05, [1, -1, 2, 0]],
  [0.33, [-1, 1, 0, 2]],
]);
const RUBBLE_BITS = Object.freeze([-0.38, -0.12, 0.2, 0.41]);
const WEDGE_SLATS = 5;

export const rise = (entity) => (entity.endY ?? entity.y) - entity.y;
// Height of the tilted top at z, relative to the entity top (near end +z at 0).
export const topAt = (entity) => (z) =>
  rise(entity) * (0.5 - z / entity.length);

function kickerParts(entity, style) {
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
      style.wedge,
    );
  });
  return [
    ...tiltedDeck(entity, height, style.kickerPool, style.edge),
    ...slats,
    // The lip at the far (high) end: the take-off edge.
    solid(
      0.04,
      height - EDGE_HEIGHT,
      -length / 2 + 2 * PX,
      [width + 0.1, 3 * PX, 4 * PX],
      style.lip,
    ),
    ...supportParts(
      entity,
      [-length / 2 + 0.3],
      1,
      topAt(entity),
      style.ground,
      style.cap,
    ),
  ];
}

function slopeParts(entity, style) {
  const { length } = entity;
  return [
    ...tiltedDeck(entity, rise(entity), style.slopePool, style.edge),
    ...supportParts(
      entity,
      [length * 0.4, -length * 0.4],
      1,
      topAt(entity),
      style.ground,
      style.cap,
    ),
  ];
}

function crumbleParts(entity, style) {
  const { length, width } = entity;
  const parts = [
    {
      pool: style.crumble.pool,
      x: 0,
      y: -DECK_HEIGHT / 2,
      z: 0,
      size: [width, DECK_HEIGHT, length],
      origin: [length / 2, -DECK_HEIGHT / 2],
      color: style.crumble.tint,
    },
    solid(
      0.02,
      -EDGE_HEIGHT / 2,
      0,
      [width + 0.04, EDGE_HEIGHT, length],
      style.edge,
    ),
  ];
  for (const [share, zigzag] of CRACKS) {
    zigzag.forEach((shift, index) =>
      parts.push(
        facePart(
          width,
          -(1.5 + index * 3) * PX,
          share * length + shift * PX,
          3 * PX,
          2 * PX,
          style.crack,
        ),
      ),
    );
    parts.push(
      facePart(width, -PX, share * length, 2 * PX, 5 * PX, style.crack),
    );
  }
  for (const share of RUBBLE_BITS)
    parts.push(
      solid(
        0,
        -DECK_HEIGHT - 1.5 * PX,
        share * length,
        [width * 0.5, 3 * PX, 3 * PX],
        style.rubble,
      ),
    );
  return parts;
}

// Builds blockParts(entity) for PlaySurfaces from a world's block style (hex colours allowed).
export function blockKit(source) {
  const style = {
    ...source,
    edge: color(source.edge),
    lip: color(source.lip),
    wedge: color(source.wedge),
    crack: color(source.crack),
    rubble: color(source.rubble),
    cap: color(source.cap),
  };
  const builders = {
    kicker: (entity) => kickerParts(entity, style),
    slope: (entity) => slopeParts(entity, style),
    crumble: (entity) => crumbleParts(entity, style),
    mushroom: (entity) => source.spring(entity, style),
    mover: (entity) => source.mover(entity, style),
  };
  return (entity) => builders[entity.motif]?.(entity) ?? null;
}
