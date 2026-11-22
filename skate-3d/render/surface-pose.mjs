// Where a surface is drawn in this frame, for every world: a moving roof at its drawn place
// (sim/surfaces.mjs moverDrawn), a touched crumbling plate shaking by one game pixel and, once it
// is gone, falling into the depth. Other surfaces stay where the simulation has them.
import { BLOCKS } from "../sim/constants.mjs";
import { moverDrawn } from "../sim/surfaces.mjs";

const PIXEL = 1 / 16;
const SHAKE_RATE = 30;
const FALL_GRAVITY = 24;
const FALL_DEPTH = 14;

export function surfacePose(entity, distance, time) {
  if (entity.drift)
    return { at: moverDrawn(entity, distance).at, drop: 0, visible: true };
  if (!entity.crumble || entity.touched === undefined)
    return { at: entity.at, drop: 0, visible: true };
  const since = time - entity.touched;
  if (since < BLOCKS.crumbleSeconds) {
    const side = Math.floor(since * SHAKE_RATE) % 2 === 0 ? -1 : 1;
    return { at: entity.at, drop: side * PIXEL, visible: true };
  }
  const falling = since - BLOCKS.crumbleSeconds;
  const drop = -0.5 * FALL_GRAVITY * falling * falling;
  return { at: entity.at, drop, visible: drop > -FALL_DEPTH };
}
