// Course checker (spec 4.2 and the additions of gate C), over many seeds and stages, in closed form
// (press-window.mjs, checked against the simulation in tools/sim-obstacles.test.mjs):
//   - every required jump has a window of at least 300 ms in every flow stage with the right input,
//     and at Cruise the right input is the one its marking asks for
//   - push gaps and brake pairs need their input (also not with the key only in the air), the
//     other jumps need none; 40 to 60 % of the jumps after the warm-up need one
//   - no required input in the warm-up; every push gap is marked on its take-off
//   - a low obstacle can be cleared with 300 ms to spare from the latest landing in front of it
//   - a mushroom bounce lands on its ledge from every point of the cap, Cruise to Fire, A or D held
//   - every stage ends with a gate at its boundary, on a platform
//   - at Fire the target's near edge (free jumps, stones) and the push arrows are in view 0.8 s
//     before the take-off edge (p10 over the last stage, like the lab)
// node skate-3d/tools/lab/validate-course.mjs [--seeds 200] [--stages 6] [--shift 1|2]
import { PHYSICS, TEMPO } from "../../sim/constants.mjs";
import { stageAt, stageBase } from "../../sim/physics.mjs";
import { launchFactor } from "../../sim/surfaces.mjs";
import { COURSE } from "../../sim/generator.mjs";
import {
  courseWithProps,
  cruiseWindow,
  inputFlight,
  jumpsOf,
  needsInput,
  stageWindows,
} from "./course-windows.mjs";
import { clearWindow, latestLanding } from "./block-window.mjs";
import { measureWindows } from "./measure-windows.mjs";
import { flightPath, touchdownAt } from "./press-window.mjs";
import { farEdge, nearEdge } from "./run-copy.mjs";
import { dispersedSeeds } from "./stats.mjs";

export const GUARANTEES = Object.freeze({
  windowMs: 300,
  share: Object.freeze([0.4, 0.6]),
  previewSeconds: 0.8,
});
const FLOWS = Object.freeze([0, 1, 2]);

function checkJumps(jumps, fail, tally) {
  for (const jump of jumps) {
    const { support, target } = jump;
    const where = `${target.chunk ?? "-"} ${target.motif} bei ${target.at.toFixed(1)} m`;
    for (const flow of FLOWS) {
      const { ms, best } = stageWindows(jump, flow);
      if (ms < GUARANTEES.windowMs)
        fail(`Fenster ${Math.round(ms)} ms, Flow ${flow}: ${where}`);
      if (flow === 0 && target.demand && best !== target.demand)
        fail(`richtige Eingabe ${target.demand}, beste ${best}: ${where}`);
    }
    if (farEdge(support) < COURSE.warmupMeters && target.demand)
      fail(`Pflicht-Eingabe im Einrollen: ${where}`);
    if ((support.cue === "push") !== (target.demand === "push"))
      fail(`Push-Markierung fehlt oder steht falsch: ${where}`);
    if (farEdge(support) < COURSE.warmupMeters) continue;
    const needs = needsInput(jump);
    if (needs !== Boolean(target.demand))
      fail(`braucht Eingabe ${needs}: ${where}`);
    if (target.demand && cruiseWindow(jump, `air-${target.demand}`).ticks)
      fail(`nur Luftsteuerung schafft es: ${where}`);
    tally.jumps += 1;
    tally.needing += Number(needs);
  }
}

// Low obstacles: from the latest landing of the jump onto their deck (every flow stage, right
// input) the clear window is at least 300 ms, or that landing is already beyond the obstacle.
function checkBlocks(jumps, props, fail) {
  for (const block of props.filter((prop) => prop.type === "block")) {
    const jump = jumps.find(({ target }) => target.id === block.surface);
    if (!jump) continue;
    for (const flow of FLOWS) {
      const landing = latestLanding(jump, flow);
      if (landing === null || landing > block.at) continue;
      const ms = clearWindow(landing, jump.target, block, jump, flow);
      if (ms < GUARANTEES.windowMs)
        fail(
          `Hindernis-Fenster ${Math.round(ms)} ms, Flow ${flow} bei ${block.at.toFixed(1)} m`,
        );
    }
  }
}

// Mushrooms: every bounce (touch anywhere on the cap, Cruise with A to Fire with D) hits the ledge.
function checkBounces(route, fail) {
  route.forEach((cap, index) => {
    if (!cap.bounce) return;
    const ledge = route[index + 1];
    const base = stageBase(stageAt(cap.at));
    const velocity = PHYSICS.jumpVelocity * launchFactor(cap);
    for (const [flow, input] of [
      [0, "air-brake"],
      [2, "air-push"],
    ]) {
      const { air } = inputFlight(base, flow, input);
      const path = flightPath(air.travel, { ...air, push: 1 });
      for (const at of [
        nearEdge(cap) - PHYSICS.overlap,
        farEdge(cap) + PHYSICS.overlap,
      ]) {
        const land = touchdownAt(at, cap.y, path, ledge, velocity);
        if (land === null)
          fail(
            `Pilz-Sprung verfehlt den Absatz (Flow ${flow}, ${input}) bei ${cap.at.toFixed(1)} m`,
          );
      }
    }
  });
}

function checkGates(route, props, stages, fail) {
  for (let stage = 1; stage <= stages; stage++) {
    const boundary = stage * TEMPO.stageLength;
    const gate = props.find(
      (prop) => prop.type === "gate" && Math.abs(prop.at - boundary) < 1,
    );
    const under = route.find(
      (surface) =>
        surface.motif === "gate" &&
        nearEdge(surface) <= boundary &&
        farEdge(surface) >= boundary,
    );
    if (!gate || !under) fail(`kein Tor an der Etappengrenze ${boundary} m`);
  }
}

// worldShift (phase 7): the course of a run that starts in Neon (1) or the Dunes (2), as the start
// world unlocked by the sponsor levels lays it; the preview figures are measured on the default
// course only.
export function validateCourses({ seeds = 200, stages = 6, worldShift = 0 } = {}) {
  const failures = [];
  const tally = { jumps: 0, needing: 0 };
  const metres = TEMPO.stageLength * stages;
  for (const seed of dispersedSeeds(seeds)) {
    const fail = (text) =>
      failures.length < 40 && failures.push(`Seed ${seed}: ${text}`);
    const { surfaces, props } = courseWithProps(seed, metres + 200, {
      worldShift,
    });
    const route = surfaces.filter((surface) => !surface.optional);
    const jumps = jumpsOf(route).filter(
      (jump) => farEdge(jump.support) < metres,
    );
    checkJumps(jumps, fail, tally);
    checkBlocks(jumps, props, fail);
    checkBounces(
      route.filter((surface) => farEdge(surface) < metres),
      fail,
    );
    checkGates(route, props, stages, fail);
  }
  const share = tally.needing / tally.jumps;
  const [low, high] = GUARANTEES.share;
  if (share < low || share > high)
    failures.push(`Anteil Pflicht-Eingaben ${(share * 100).toFixed(1)} %`);
  const { metrics } = measureWindows({ seeds, stages });
  if (metrics.previewNearTopP10 < GUARANTEES.previewSeconds)
    failures.push(
      `Vorschau Nahkante ${metrics.previewNearTopP10.toFixed(2)} s`,
    );
  if (metrics.previewPushCueMin < GUARANTEES.previewSeconds)
    failures.push(`Push-Pfeile ${metrics.previewPushCueMin.toFixed(2)} s`);
  return {
    ok: failures.length === 0,
    failures,
    share,
    jumps: tally.jumps,
    metrics,
  };
}

const isMain = process.argv[1]?.endsWith("validate-course.mjs");
if (isMain) {
  const option = (name, fallback) => {
    const index = process.argv.indexOf(`--${name}`);
    return index > 0 ? Number(process.argv[index + 1]) : fallback;
  };
  const result = validateCourses({
    seeds: option("seeds", 200),
    stages: option("stages", 6),
    worldShift: option("shift", 0),
  });
  const lines = [
    `Sprünge ${result.jumps}, Pflicht-Eingaben ${(result.share * 100).toFixed(1)} %, kleinstes Fenster ${Math.round(result.metrics.minJumpWindowMs)} ms`,
    ...result.failures,
    result.ok
      ? "Strecke: alle Garantien erfüllt."
      : "Strecke: Garantien verletzt.",
  ];
  process.stdout.write(`${lines.join("\n")}\n`);
  process.exitCode = result.ok ? 0 : 1;
}
