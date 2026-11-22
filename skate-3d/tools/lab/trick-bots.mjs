// Lab bots for ride-v5 tricks (task item 10): every bot plans its flight time from the geometry
// and lets go of all trick keys RELEASE_LEAD seconds before the planned touchdown.
//   hold:    holds flip for as many turns as fit, holds jump for a spin on every second flight
//   release: taps a flip, or holds a grab and lets go in time, alternately
//   push:    taps a flip and sets the range with push/brake before a late take-off
import { FIXED_STEP, Run, supportOf } from "./run-copy.mjs";
import { planTakeoff } from "./plan.mjs";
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

// Ground part of the push bot: press late at the edge and set the tempo so it lands mid-target.
function pushApproach(run, plan) {
  if (!plan.interval) return null;
  const late = plan.interval.high - run.speed * 0.12;
  const wanted = (plan.target.at - late) / plan.interval.flight;
  run.setAction("push", wanted > run.speed * 1.01);
  run.setAction("brake", wanted < run.speed * 0.99);
  return late - run.speed * FIXED_STEP;
}

export const BOTS = Object.freeze({
  hold: { air: holdBot, wild: true },
  release: { air: releaseBot, wild: false },
  push: { air: pushBot, wild: false, approach: pushApproach },
});

// Runs one bot; returns the run and one record per flight that carried a trick.
export function runTrickBot(name, seed, seconds) {
  const bot = BOTS[name];
  const flights = [];
  const run = new Run(seed, (event) => {
    if (event.type !== "land" || !event.landing || !current) return;
    flights.push({ quality: event.landing.quality, planned: current.target, surface: run.support });
  });
  const plan = { flights: 0 };
  let current = null;
  let planned = null;
  while (!run.dead && run.time < seconds) {
    const support = supportOf(run);
    if (support) {
      const takeoff = planTakeoff(run, bot.wild);
      if (planned?.support !== support.id) planned = { support: support.id, takeoff };
      const pressAt = bot.approach && takeoff ? bot.approach(run, takeoff) : takeoff?.pressAt;
      const press = takeoff !== null && run.distance >= (pressAt ?? takeoff.pressAt);
      run.setAction("jump", press);
      if (press) current = { target: takeoff.target.id, flight: takeoff.flight ?? 1 };
      for (const action of ["flip", "grab"]) run.setAction(action, false);
    } else if (run.air && current) {
      if (run.air.time < FIXED_STEP * 1.5) {
        plan.flights += 1;
        plan.spinHeld = true;
      }
      for (const action of ["push", "brake", "jump"]) run.setAction(action, false);
      bot.air(run, current.flight, plan);
    }
    run.tick(FIXED_STEP);
  }
  return { run, flights };
}
