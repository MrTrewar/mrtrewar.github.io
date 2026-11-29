// Geometry of the obstacles that need a tempo input (spec 4.2, since gate C on 2026-11-22).
// All lengths are measured at the cruise tempo of the course position (stage base, Cruise, no
// trick boost): the tempo of a rider who does not trick.
//   push gap:   longer than the farthest landing without push or brake (coyote jump included)
//   brake pair: a short stone and a short target so close that the earliest jump from the stone
//               without braking flies past the target
// Since the second showing of gate C (2026-11-22) both count the full air control (airReach): a
// push gap stays out of reach with D pressed only in the air, a brake pair with A only in the air;
// a rider holding the right key through the flight gains the same correction, so his window stays.
import { AIR, FIXED_STEP, PHYSICS, PUSH } from "./constants.mjs";
import { airtime } from "./physics.mjs";

export const OBSTACLE = Object.freeze({
  // Safety margins in seconds of cruise tempo.
  pushMargin: 0.03,
  brakeMargin: 0.05,
  // Stone and brake target in seconds of cruise tempo.
  stone: 0.3,
  brakeTarget: Object.freeze([0.46, 0.04]),
  // A braking rider jumping at the edge lands this share into the stone (tutorial: lenientAim).
  stoneAim: 0.4,
  lenientAim: 0.6,
  lenientStone: 0.4,
  lenientTarget: 0.2,
});

const OVERLAP = PHYSICS.overlap;
// A jump still starts this long after rolling off an edge (coyote time, rounded up to ticks).
const COYOTE = PHYSICS.coyoteTime + 2 * FIXED_STEP;
const COYOTE_DROP = (PHYSICS.gravity * COYOTE * COYOTE) / 2;
const flight = (rise, lift = 0) => airtime(rise, lift) ?? 0;

// Farthest landing beyond a far edge without push or brake: roll off, jump at the last coyote tick.
// `lift`: a take-off from a kicker ramp (phase 5) flies that much faster upwards.
export const reachBeyondEdge = (speed, rise, lift = 0) =>
  OVERLAP + speed * (COYOTE + flight(rise + COYOTE_DROP, lift));

// Farthest an air correction moves a jump of `seconds` at the travel tempo `travel`: AIR.span
// reached at AIR.rate from the first air tick, summed per tick like sim/tempo.mjs, one tick extra.
export function airReach(travel, seconds) {
  const ticks = Math.ceil(seconds / FIXED_STEP) + 1;
  let correction = 0;
  let sum = 0;
  for (let tick = 0; tick < ticks; tick++) {
    correction = Math.min(AIR.span, correction + AIR.rate * FIXED_STEP);
    sum += correction;
  }
  return travel * sum * FIXED_STEP;
}

// Gap of a push obstacle: the near edge lies beyond every landing without push on the ground, air
// control included (a coyote jump starts its correction at the jump).
// `lenient` (the tutorial "Erste Line"): without the air reach, so the window with push is about
// 0.1 s longer and a reaction of 0.1 to 0.45 s after the cue still clears it; D only in the air
// may then clear it too, which the tutorial accepts.
export const pushGap = (cruise, rise, lenient = false, lift = 0) =>
  reachBeyondEdge(cruise, rise, lift) +
  (lenient ? 0 : airReach(cruise, flight(rise + COYOTE_DROP, lift))) +
  OVERLAP +
  OBSTACLE.pushMargin * cruise;

// Gap from the deck to the stone: a braking rider jumping at the edge lands near the stone's start.
// He keeps A held in the air, so the air correction shortens his flight too.
// `aim`: share of the stone a braked edge jump lands in (the tutorial lands deeper, so the jump
// window onto the stone is longer).
export const stoneGap = (cruise, rise, stone, aim = OBSTACLE.stoneAim) =>
  cruise * PUSH.min * flight(rise) -
  airReach(cruise, flight(rise)) -
  stone * aim;

// Distance from the stone's near edge to the far edge of the brake target: the earliest jump from
// the stone (landed at its very start, jumped one tick later) without braking flies past it.
// A only in the air shortens that jump by airReach, so the span is that much shorter.
// `lenient` (tutorial): without the air reach, so stones and the target leave more room.
export const brakeSpan = (cruise, rise, lenient = false) =>
  cruise * (FIXED_STEP + flight(rise)) -
  (lenient ? 0 : airReach(cruise, flight(rise))) -
  2 * OVERLAP -
  OBSTACLE.brakeMargin * cruise;
