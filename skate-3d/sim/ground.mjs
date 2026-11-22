// The rider on the ground (spec 4.1, phase 5): standing on a surface (crumbling plates start their
// clock, a downhill slope gives flow once), rolling from one surface onto the next without a jump
// when their heights meet, and the height he follows along a slope.
import { BLOCKS } from "./constants.mjs";
import { gainFlow } from "./run-events.mjs";
import { isDownhill, isGone, surfaceHeight } from "./surfaces.mjs";

// The rider now stands on `surface` (after a landing or rolling over).
export function standOn(run, surface) {
  run.support = surface.id;
  run.lift = surface.lift ?? 0;
  run.lastSurfaceY = surface.y;
  if (surface.crumble && surface.touched === undefined) surface.touched = run.time;
  if (isDownhill(surface) && !surface.flowed) {
    surface.flowed = true;
    gainFlow(run, BLOCKS.slopeFlow);
  }
}

// A surface the rider rolls onto from his support: it overlaps him and its height meets his.
export function rollOnto(run) {
  for (const entity of run.entities) {
    if (entity.id === run.support || entity.type !== "platform") continue;
    if (!run.overlaps(entity) || isGone(entity, run.time)) continue;
    if (Math.abs(surfaceHeight(entity, run.distance) - run.y) <= BLOCKS.groundStep)
      return entity;
  }
  return null;
}

// True while `surface` still carries the rider at his position.
export const carries = (run, surface) =>
  Boolean(surface) && run.overlaps(surface) && !isGone(surface, run.time);
