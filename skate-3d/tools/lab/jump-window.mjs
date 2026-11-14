// Which press ticks on the current surface carry the rider to a forward surface?
import {
  FIXED_STEP,
  buildTimeline,
  cloneRun,
  riderPosition,
  sideCameraWidth,
} from "./course.mjs";

const MAX_SURFACE_TICKS = 400;
const MAX_FLIGHT_TICKS = 220;

// Per press offset: { offset, position, ok: { [axis]: landedForward } } for constant air-steer axes.
export function jumpWindow(base, axes, groundPolicy = () => 0, step = 1) {
  const surfaceId = base.support;
  const walker = cloneRun(base);
  const results = [];
  for (let offset = 0; offset < MAX_SURFACE_TICKS; offset++) {
    if (walker.dead || (walker.support === null && walker.coyote <= 0)) break;
    if (walker.support !== null && walker.support !== surfaceId) break;
    if (offset % step === 0)
      results.push(pressAt(walker, offset, axes, surfaceId));
    walker.steer(groundPolicy(walker));
    walker.tick(FIXED_STEP);
  }
  return results;
}

function pressAt(walker, offset, axes, surfaceId) {
  const entry = { offset, position: riderPosition(walker), ok: {} };
  for (const axis of axes) {
    const probe = cloneRun(walker);
    probe.jump(false);
    let landed = false;
    for (let tick = 0; tick < MAX_FLIGHT_TICKS && !probe.dead; tick++) {
      probe.steer(axis);
      probe.tick(FIXED_STEP);
      if (probe.support !== null && probe.didJump === false && tick > 2) {
        landed = probe.support !== surfaceId;
        break;
      }
    }
    entry.ok[axis] = landed;
  }
  return entry;
}

// Distance and speed depend only on time in ride-v4, so screen visibility is solved on a timeline.
const TIMELINE = buildTimeline(60 * 130);
const RIDER_SCREEN_SHARE = 0.65;

// First tick at which `position` is inside the visible area ahead of the rider.
export function firstVisibleTick(position, aspect, beforeTick) {
  for (let tick = Math.max(0, beforeTick - 600); tick <= beforeTick; tick++) {
    const visibleAhead =
      RIDER_SCREEN_SHARE * sideCameraWidth(aspect, TIMELINE.speed[tick]);
    if (position - TIMELINE.distance[tick] <= visibleAhead) return tick;
  }
  return beforeTick;
}
