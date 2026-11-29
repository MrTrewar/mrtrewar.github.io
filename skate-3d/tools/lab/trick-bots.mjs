// Lab bots for ride-v5 tricks (task item 10): every bot plans its flight time from the geometry
// and lets go of all trick keys RELEASE_LEAD seconds before the planned touchdown. Since gate C
// (2026-11-22) all of them push and brake where the markings ask (TakeoffPlanner), since the
// second showing they keep that key held in the flight.
//   hold:    holds flip for as many turns as fit, holds jump for a spin on every second flight
//   release: taps a flip, or holds a grab and lets go in time, alternately
//   push:    taps a flip; before gate C it chose push or brake itself for a late take-off, now the
//            markings decide that, so it is the plain flip bot
import { FIXED_STEP, Run, airtime, supportOf } from "./run-copy.mjs";
import { TakeoffPlanner } from "./plan.mjs";
import { gaussianSource } from "./stats.mjs";
import { TRICK } from "../../sim/constants.mjs";

export const RELEASE_LEAD = 0.18;
const TRICK_START = 0.05;

const flipTurnsFor = (flight) =>
  Math.max(1, Math.floor((flight - RELEASE_LEAD - TRICK_START) / TRICK.flipSeconds));

function holdBot(run, flight, plan) {
  const time = run.air.time;
  const releaseAt = flight - RELEASE_LEAD;
  const turns = flipTurnsFor(flight);
  const flipping = time >= TRICK_START && time < releaseAt && (run.air.flip?.turns ?? 0) < turns - 0.4;
  run.setAction("flip", flipping);
  const spinning = plan.flights % 2 === 1 && time < releaseAt && (run.air.spin?.halves ?? 0) < 1.6;
  run.setAction("jump", spinning && plan.spinHeld);
  plan.spinHeld = spinning && plan.spinHeld;
}

function releaseBot(run, flight, plan) {
  const time = run.air.time;
  if (plan.flights % 2 === 0) {
    run.setAction("flip", time >= TRICK_START && time < TRICK_START + FIXED_STEP);
    return;
  }
  run.setAction("grab", time >= TRICK_START && time < flight - RELEASE_LEAD);
}

function pushBot(run, flight) {
  const time = run.air.time;
  run.setAction("flip", time >= TRICK_START && time < TRICK_START + FIXED_STEP);
}

export const BOTS = Object.freeze({
  hold: { air: holdBot, wild: true },
  release: { air: releaseBot, wild: false },
  push: { air: pushBot, wild: false },
});

// Runs one bot; returns the run, one record per flight that carried a trick and how often SPECIAL
// started. `sigmaMs` (phase 5 part 2): Gaussian timing error of the take-offs like the survival
// bots (0: the exact middle of every press window).
export function runTrickBot(name, seed, seconds, sigmaMs = 0) {
  const bot = BOTS[name];
  const flights = [];
  let specialStarts = 0;
  const noise = gaussianSource(seed ^ (sigmaMs * 7919));
  const shift = () => (noise() * sigmaMs) / 1000;
  const run = new Run(seed, (event) => {
    if (event.type === "special" && event.active) specialStarts += 1;
    if (event.type !== "land" || !event.landing || !current) return;
    flights.push({ quality: event.landing.quality, planned: current.target, surface: run.support });
  });
  const plan = { flights: 0 };
  const planner = new TakeoffPlanner({ wild: bot.wild });
  let current = null;
  while (!run.dead && run.time < seconds) {
    const { axis, press, plan: takeoff } = planner.next(run, shift);
    // On the support, or rolled off the edge and still in coyote time.
    if (supportOf(run) || (press && !run.didJump)) {
      run.setAction("push", axis > 0);
      run.setAction("brake", axis < 0);
      run.setAction("jump", press);
      // A jump over a low obstacle has no plan: it lands on the same deck after a flat arc.
      if (press)
        current = takeoff
          ? { target: takeoff.target.id, flight: takeoff.flight ?? 1 }
          : { target: run.support, flight: airtime(0) };
      for (const action of ["flip", "grab"]) run.setAction(action, false);
    } else if (run.air && current) {
      if (run.air.time < FIXED_STEP * 1.5) {
        plan.flights += 1;
        plan.spinHeld = true;
      }
      // The key of the take-off stays held through the flight (air control, gate C second
      // showing); the flip variant follows it.
      run.setAction("push", axis > 0);
      run.setAction("brake", axis < 0);
      run.setAction("jump", false);
      bot.air(run, current.flight, plan);
    }
    run.tick(FIXED_STEP);
  }
  return { run, flights, specialStarts };
}
