// Jump windows of a generated course per flow stage and input (spec 4.2 since gate C): which
// jumps need a tempo input, and how long the window is with the right one. Shared by the lab
// (measure-windows.mjs) and tools/sim-obstacles.test.mjs.
import { BOOST, PHYSICS, PUSH, TEMPO } from "../../sim/constants.mjs";
import { extendCourse } from "../../sim/generator.mjs";
import { stageAt, stageBase } from "../../sim/physics.mjs";
import { Run } from "../../sim/run.mjs";
import { pressWindow } from "./press-window.mjs";

// Trick boost assumed per flow stage: Cruise none, Flow half, Fire the cap.
export const STAGE_BOOST = Object.freeze([0, BOOST.max / 2, BOOST.max]);
export const INPUTS = Object.freeze(["none", "push", "brake"]);

const nearEdge = (surface) => surface.at - surface.length / 2;
const farEdge = (surface) => surface.at + surface.length / 2;

// Every surface of a course up to `metres`, sorted; required ones unless `optional`.
export function courseOf(seed, metres, optional = false) {
  const run = new Run(seed);
  const all = new Set(run.entities);
  for (let position = 0; position <= metres; position += 50) {
    run.distance = position;
    extendCourse(run);
    for (const entity of run.entities) all.add(entity);
  }
  return [...all]
    .filter((surface) => optional || !surface.optional)
    .sort((a, b) => a.at - b.at);
}

// Consecutive required jumps (support → target) after the start platform.
export function jumpsOf(route) {
  const jumps = [];
  for (let index = 1; index < route.length; index++)
    if (route[index - 1].motif !== "start")
      jumps.push({ support: route[index - 1], target: route[index] });
  return jumps;
}

// Ground tempo of a rider who holds `input` long enough: braking spends the boost.
export function inputTempo(base, stage, input) {
  return inputFlight(base, stage, input).speed;
}

// Ground speed and air control of a rider who holds `input` on the ground and through the flight
// (since gate C, second showing). "air-push" and "air-brake" hold nothing on the ground and press
// D or A only in the air (the inputs that must not clear a push gap or a brake pair).
export function inputFlight(base, stage, input) {
  const flow = base * TEMPO.flowFactors[stage];
  const boosted = flow * (1 + STAGE_BOOST[stage]);
  if (input === "brake")
    return { speed: flow * PUSH.min, air: { travel: flow, push: PUSH.min, axis: -1 } };
  if (input === "push")
    return { speed: boosted * PUSH.max, air: { travel: boosted, push: PUSH.max, axis: 1 } };
  if (input === "air-push" || input === "air-brake")
    return {
      speed: boosted,
      air: { travel: boosted, push: 1, axis: input === "air-push" ? 1 : -1 },
    };
  return { speed: boosted, air: null };
}

// Where the rider stands when the window opens: the middle of the support (the bots aim there).
export const landingPoint = (support) =>
  nearEdge(support) + support.length * 0.5;

const baseAt = (support) => stageBase(stageAt(farEdge(support)));

// Without any input at the cruise tempo (Cruise, no boost), from the earliest possible landing.
export function needsInput({ support, target }) {
  return cruiseWindow({ support, target }, "none").ticks === 0;
}

// Window at the cruise tempo from the earliest possible landing, for `input` (see inputFlight).
export function cruiseWindow({ support, target }, input) {
  const start = nearEdge(support) - PHYSICS.overlap;
  const { speed, air } = inputFlight(baseAt(support), 0, input);
  return pressWindow(start, support, target, speed, air);
}

// Window in ms per input at a flow stage, and the best of them.
export function stageWindows({ support, target }, stage) {
  const base = baseAt(support);
  const windows = Object.fromEntries(
    INPUTS.map((input) => {
      const { speed, air } = inputFlight(base, stage, input);
      return [
        input,
        pressWindow(landingPoint(support), support, target, speed, air).ms,
      ];
    }),
  );
  const best = INPUTS.reduce((a, b) => (windows[b] > windows[a] ? b : a));
  return { windows, best, ms: windows[best] };
}
