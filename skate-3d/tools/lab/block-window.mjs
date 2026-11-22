// Low obstacles in closed form (phase 5): the latest landing of the jump onto an obstacle's deck,
// and the window of presses from there whose flight clears the obstacle and lands on the deck
// behind it. Same per-tick model as press-window.mjs (sim/props.mjs checks the rider's feet against
// the obstacle top after every tick within its length plus the overlap).
import { FIXED_STEP, PHYSICS } from "../../sim/constants.mjs";
import { stageAt, stageBase } from "../../sim/physics.mjs";
import {
  carriedPresses,
  inputFlight,
  landingPoint,
  stageWindows,
} from "./course-windows.mjs";
import {
  flightPath,
  launchVelocity,
  pressWindow,
  takeoffFor,
  touchdownAt,
} from "./press-window.mjs";

const { gravity, overlap } = PHYSICS;
const heightAt = (y0, velocity, ticks) => {
  const time = ticks * FIXED_STEP;
  return y0 + velocity * time - (gravity * time * time) / 2;
};

const baseOf = (surface) => stageBase(stageAt(surface.at + surface.length / 2));

// Course position of the latest landing on the target of `jump` at `flow` with the best input.
export function latestLanding(jump, flow) {
  const { support, target } = jump;
  const { best } = stageWindows(jump, flow);
  const { speed, air } = inputFlight(baseOf(support), flow, best);
  const start = landingPoint(support);
  const until = carriedPresses(support);
  const window = pressWindow(start, support, target, speed, air, until);
  if (!window.ticks) return null;
  const takeoff = takeoffFor(start, support, speed, window.last, until);
  const path = flightPath(speed, air);
  return touchdownAt(takeoff.position, takeoff.y0, path, target, launchVelocity(support));
}

// True when the flight of a take-off at `position` passes over the obstacle.
function clears(position, y0, path, block, velocity) {
  const reach = block.length / 2 + overlap;
  if (position >= block.at - reach) return false;
  for (let tick = 1; tick < 400; tick++) {
    const height = heightAt(y0, velocity, tick);
    const x = position + path(tick - 1);
    if (x > block.at + reach) return true;
    if (Math.abs(x - block.at) <= reach && height < block.y + block.height) return false;
    if (height < y0 - 2) return false;
  }
  return false;
}

// Longest run of presses (ms) from `start` on `deck` at `flow` without input that clear the
// obstacle and land on the deck behind it.
export function clearWindow(start, deck, block, jump, flow) {
  const { speed } = inputFlight(baseOf(jump.support), flow, "none");
  const path = flightPath(speed);
  const velocity = launchVelocity(deck);
  let best = 0;
  let current = 0;
  const presses = Math.ceil((block.at - start) / (speed * FIXED_STEP)) + 1;
  for (let press = 0; press <= presses; press++) {
    const takeoff = takeoffFor(start, deck, speed, press);
    const hit =
      takeoff !== null &&
      clears(takeoff.position, takeoff.y0, path, block, velocity) &&
      touchdownAt(takeoff.position, takeoff.y0, path, deck, velocity) !== null;
    current = hit ? current + 1 : 0;
    best = Math.max(best, current);
  }
  return best * FIXED_STEP * 1000;
}
