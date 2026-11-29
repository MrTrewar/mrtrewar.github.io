// Which jump presses land on a target, for a rider who holds one input (constant speed) on a
// support. Exact per-tick model of sim/run.mjs (move, leave the edge, coyote jump, arc, landing
// check), in closed form, so the lab can ask it for every jump of 200 seeds. tools/sim-obstacles
// .test.mjs checks it against the real simulation. Since the second showing of gate C the held
// input also acts in the air (air control): `air` = { travel, push, axis } gives the travel tempo,
// the push factor at the take-off and the axis held in the flight.
// Phase 5: the take-off height follows a slope, a kicker or mushroom lifts the jump (support.lift)
// and a crumbling plate carries only `until` presses from the start (it falls, the coyote time
// still holds).
import { BLOCKS, FIXED_STEP, PHYSICS } from "../../sim/constants.mjs";
import { airPush, pushAndBail } from "../../sim/physics.mjs";
import { surfaceHeight } from "../../sim/surfaces.mjs";

const { gravity, jumpVelocity, coyoteTime, overlap } = PHYSICS;
const STEP = FIXED_STEP;
// Ticks after rolling off an edge in which a jump still starts (coyote > 0 at the check).
export const COYOTE_TICKS = Math.ceil(coyoteTime / STEP - 1e-9) - 1;

// Presses a crumbling plate carries after the touch (the support check of tick `press + 1`).
export const CRUMBLE_PRESSES = Math.round(BLOCKS.crumbleSeconds / STEP) - 1;

export const launchVelocity = (support) => jumpVelocity * (1 + (support?.lift ?? 0));

const heightAt = (y0, ticks, velocity = jumpVelocity) => {
  const time = ticks * STEP;
  return y0 + velocity * time - (gravity * time * time) / 2;
};

const overlapsAt = (surface, position) =>
  Math.abs(position - surface.at) <= surface.length / 2 + overlap;

// Air tick of the touchdown on a surface at height `surfaceY` (tick 1 is the take-off tick).
function touchdownTick(y0, surfaceY, velocity = jumpVelocity) {
  const discriminant = velocity * velocity + 2 * gravity * (y0 - surfaceY);
  if (discriminant < 0) return null;
  const time = (velocity + Math.sqrt(discriminant)) / gravity;
  let tick = Math.max(1, Math.ceil(time / STEP - 1e-9));
  while (heightAt(y0, tick, velocity) > surfaceY) tick += 1;
  while (tick > 1 && heightAt(y0, tick - 1, velocity) <= surfaceY) tick -= 1;
  return tick;
}

// Distance flown after `ticks` air ticks that move (the ticks after the take-off tick).
export function flightPath(speed, air = null) {
  if (!air || !air.axis) return (ticks) => ticks * speed * STEP;
  const travelled = [0];
  let push = air.push;
  let sum = 0;
  return (ticks) => {
    while (travelled.length <= ticks) {
      push = airPush(push, air.axis, air.push, STEP);
      sum += air.travel * pushAndBail(push, 1) * STEP;
      travelled.push(sum);
    }
    return travelled[ticks];
  };
}

// Air tick at which a flight touches down on `surface`, or null when it misses it.
// Targets are flat (slopes are rolled onto, never jumped onto, in the chunk library).
// Like the simulation, a touchdown still counts one tick later while the height of the tick
// before lies within 0.001 of the surface (a target a hair above the take-off).
function touchdownOn(position, y0, path, surface, velocity) {
  const first = touchdownTick(y0, surface.y, velocity);
  if (first === null) return null;
  for (let tick = first; heightAt(y0, tick - 1, velocity) >= surface.y - 0.001; tick++)
    if (overlapsAt(surface, position + path(tick - 1))) return tick;
  return null;
}

// Course position of the touchdown on `surface` (null when the flight misses it).
export function touchdownAt(position, y0, path, surface, velocity = jumpVelocity) {
  const tick = touchdownOn(position, y0, path, surface, velocity);
  return tick === null ? null : position + path(tick - 1);
}

// True when a take-off at `position` and height `y0` along `path` touches down on `target`
// (and not first back on `support`, when given).
export function landsOn(position, y0, path, target, support = null, velocity = jumpVelocity) {
  const tick = touchdownOn(position, y0, path, target, velocity);
  if (tick === null) return false;
  if (!support || support.crumble) return true;
  const back = touchdownOn(position, y0, path, support, velocity);
  return back === null || back > tick;
}

// Take-off of a press before tick `press` (0: before the next tick) from `start` on `support`:
// { position, y0 } or null when the coyote time is over.
// `until`: presses the support still carries (a crumbling plate), Infinity for any other.
export function takeoffFor(start, support, speed, press, until = Infinity) {
  const position = start + (press + 1) * speed * STEP;
  // The height of the tick before (the rider's y is set at the end of a tick).
  const ground = surfaceHeight(support, start + press * speed * STEP);
  if (overlapsAt(support, position) && press < until)
    return { position, y0: ground };
  const leave = Math.ceil(
    (support.at + support.length / 2 + overlap - start) / (speed * STEP) - 1,
  );
  let leaveTick = Math.max(0, leave);
  while (overlapsAt(support, start + (leaveTick + 1) * speed * STEP))
    leaveTick += 1;
  leaveTick = Math.min(leaveTick, until);
  const fallen = press - leaveTick;
  if (fallen < 0 || fallen > COYOTE_TICKS) return null;
  const left = surfaceHeight(support, start + leaveTick * speed * STEP);
  const drop = (gravity * (fallen * STEP) ** 2) / 2;
  return { position, y0: left - drop };
}

// Longest run of presses (from `start`, rider on `support` at constant `speed`, `air` as in
// flightPath) that land on `target`: { ticks, ms, first, last } with first/last as press indices,
// or ticks 0.
export function pressWindow(start, support, target, speed, air = null, until = Infinity) {
  const path = flightPath(speed, air);
  const velocity = launchVelocity(support);
  const reach = support.at + support.length / 2 + overlap - start;
  const presses = Math.ceil(reach / (speed * STEP)) + COYOTE_TICKS + 1;
  let best = { ticks: 0, ms: 0, first: -1, last: -1 };
  let runFirst = -1;
  for (let press = 0; press <= presses; press++) {
    const takeoff = takeoffFor(start, support, speed, press, until);
    const hit =
      takeoff !== null &&
      landsOn(takeoff.position, takeoff.y0, path, target, support, velocity);
    if (hit && runFirst < 0) runFirst = press;
    if (hit && press - runFirst + 1 > best.ticks)
      best = {
        ticks: press - runFirst + 1,
        ms: (press - runFirst + 1) * STEP * 1000,
        first: runFirst,
        last: press,
      };
    if (!hit) runFirst = -1;
  }
  return best;
}

// Distance at which to press for the middle of the window (null: no window).
export function pressDistance(start, window, speed) {
  if (!window.ticks) return null;
  return start + ((window.first + window.last) / 2) * speed * STEP;
}
