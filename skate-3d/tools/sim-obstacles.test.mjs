// Obstacles that need a tempo input (spec 4.2, since gate C on 2026-11-22). The rule "a window of
// 300 ms in every flow stage without push or brake" made every gap clearable with the jump key
// alone; it is replaced by: push gaps cannot be cleared without pushing, brake pairs not without
// braking, and with the right input every jump has a window of at least 300 ms in every stage.
import assert from "node:assert/strict";
import test from "node:test";

import { FIXED_STEP, PHYSICS, PUSH, TEMPO } from "../sim/constants.mjs";
import { travelTempo } from "../sim/frame.mjs";
import { COURSE } from "../sim/generator.mjs";
import { stageAt, stageBase } from "../sim/physics.mjs";
import { Run } from "../sim/run.mjs";
import {
  cruiseWindow,
  courseOf,
  jumpsOf,
  needsInput,
  stageWindows,
} from "./lab/course-windows.mjs";
import { pressWindow } from "./lab/press-window.mjs";
import { cloneRun } from "./lab/run-copy.mjs";

const SEEDS = Array.from(
  { length: 60 },
  (_, index) => Math.imul(index + 1, 0x9e3779b9) >>> 0,
);
const STAGES = 6;
const nearEdge = (surface) => surface.at - surface.length / 2;
const farEdge = (surface) => surface.at + surface.length / 2;

// A real Run of `seed`, the rider standing at `start` on `support` at the stage base (Cruise, no
// boost), holding `input` long enough that the push factor has settled.
function placed(seed, support, start, input) {
  const run = new Run(seed);
  run.entities = courseOf(seed, farEdge(support) + 100, true);
  run.lastRoute = run.entities.at(-1);
  run.serial = Math.max(...run.entities.map((entity) => entity.id));
  run.time = 100;
  run.distance = start;
  run.base = stageBase(stageAt(start));
  run.support = support.id;
  run.y = support.y;
  run.push = input === "push" ? PUSH.max : input === "brake" ? PUSH.min : 1;
  if (input !== "none") run.setAction(input, true);
  return run;
}

// Press ticks (from the placed state) whose jump lands on `target`, simulated tick by tick.
// `airAction`: a key pressed only after the take-off (air control alone).
function simulatedHits(run, target, airAction = null) {
  const hits = [];
  for (let press = 0; press < 240; press++) {
    const probe = cloneRun(run);
    for (let tick = 0; tick < press && !probe.dead; tick++) probe.tick(FIXED_STEP);
    if (probe.dead || (probe.support === null && probe.coyote <= 0)) break;
    probe.setAction("jump", true);
    probe.tick(FIXED_STEP);
    probe.setAction("jump", false);
    if (airAction) probe.setAction(airAction, true);
    for (let tick = 0; tick < 200 && probe.support === null && !probe.dead; tick++)
      probe.tick(FIXED_STEP);
    if (probe.support === target.id) hits.push(press);
  }
  return hits;
}

const longestRun = (hits) => {
  let best = 0;
  let current = 0;
  hits.forEach((press, index) => {
    current = index && press === hits[index - 1] + 1 ? current + 1 : 1;
    best = Math.max(best, current);
  });
  return best;
};

function firstJump(seed, demand) {
  const jumps = jumpsOf(courseOf(seed, TEMPO.stageLength * 2));
  return jumps.find((jump) => jump.target.demand === demand);
}

test("a push gap cannot be cleared without pushing, and with pushing it can", () => {
  for (const seed of SEEDS.slice(0, 3)) {
    const { support, target } = firstJump(seed, "push");
    const start = nearEdge(support) - PHYSICS.overlap;
    assert.deepEqual(simulatedHits(placed(seed, support, start, "none"), target), []);
    assert.deepEqual(simulatedHits(placed(seed, support, start, "brake"), target), []);
    // Gate C, second showing: D pressed only in the air (air control) does not clear it either.
    assert.deepEqual(
      simulatedHits(placed(seed, support, start, "none"), target, "push"),
      [],
    );
    const pushed = simulatedHits(placed(seed, support, start, "push"), target);
    assert.ok(longestRun(pushed) * FIXED_STEP >= 0.3, `seed ${seed}: ${pushed}`);
  }
});

test("a brake pair cannot be cleared without braking, and with braking it can", () => {
  for (const seed of SEEDS.slice(0, 3)) {
    const { support, target } = firstJump(seed, "brake");
    assert.equal(support.motif, "stone");
    const earliest = nearEdge(support) - PHYSICS.overlap;
    assert.deepEqual(simulatedHits(placed(seed, support, earliest, "none"), target), []);
    assert.deepEqual(simulatedHits(placed(seed, support, earliest, "push"), target), []);
    assert.deepEqual(
      simulatedHits(placed(seed, support, earliest, "none"), target, "brake"),
      [],
    );
    const aimed = nearEdge(support) + support.length / 2;
    const braked = simulatedHits(placed(seed, support, aimed, "brake"), target);
    assert.ok(longestRun(braked) * FIXED_STEP >= 0.3, `seed ${seed}: ${braked}`);
  }
});

test("the lab's press window matches the simulation tick for tick", () => {
  for (const seed of SEEDS.slice(3, 5)) {
    for (const [demand, input] of [["push", "push"], ["brake", "brake"]]) {
      const { support, target } = firstJump(seed, demand);
      const start = nearEdge(support) + support.length / 2;
      const run = placed(seed, support, start, input);
      for (let warm = 0; warm < 2; warm++) run.tick(FIXED_STEP);
      const hits = simulatedHits(run, target);
      const air = {
        travel: travelTempo(run),
        push: run.push,
        axis: input === "push" ? 1 : -1,
      };
      const window = pressWindow(run.distance, support, target, run.speed, air);
      assert.equal(window.ticks, longestRun(hits), `seed ${seed} ${demand} ${JSON.stringify(window)} ${hits}`);
      assert.equal(window.first, hits[0], `seed ${seed} ${demand}`);
    }
  }
});

test("over 60 seeds and six stages every jump has a window of 300 ms with the right input", () => {
  for (const seed of SEEDS) {
    for (const jump of jumpsOf(courseOf(seed, TEMPO.stageLength * STAGES))) {
      for (const stage of [0, 1, 2]) {
        const { ms, best, windows } = stageWindows(jump, stage);
        const where = `seed ${seed} ${jump.target.motif} at ${jump.target.at.toFixed(1)} stage ${stage}`;
        assert.ok(ms >= 300, `${where}: ${JSON.stringify(windows)}`);
        if (stage === 0 && jump.target.demand)
          assert.equal(best, jump.target.demand, where);
      }
    }
  }
});

test("push gaps and brake pairs need their input, and 40 to 60 % of the jumps need one", () => {
  let needing = 0;
  let total = 0;
  for (const seed of SEEDS) {
    for (const jump of jumpsOf(courseOf(seed, TEMPO.stageLength * STAGES))) {
      if (farEdge(jump.support) < COURSE.warmupMeters) continue;
      const needs = needsInput(jump);
      assert.equal(needs, Boolean(jump.target.demand), `seed ${seed} ${jump.target.motif}`);
      needing += Number(needs);
      total += 1;
    }
  }
  const share = needing / total;
  assert.ok(share >= 0.4 && share <= 0.6, String(share));
});

test("the warm-up needs no input, and every push gap is marked on its take-off", () => {
  for (const seed of SEEDS.slice(0, 20)) {
    const jumps = jumpsOf(courseOf(seed, TEMPO.stageLength * 2));
    for (const { support, target } of jumps) {
      if (nearEdge(target) < COURSE.warmupMeters)
        assert.equal(target.demand, undefined, `seed ${seed}`);
      assert.equal(support.cue === "push", target.demand === "push", `seed ${seed}`);
      if (target.demand === "brake") assert.equal(support.motif, "stone");
    }
  }
});

// Gate C, second showing: air control alone (D or A pressed only after the take-off) never clears a
// push gap or a brake pair, over 60 seeds and six stages, from the earliest landing on.
test("air control alone clears no push gap and no brake pair", () => {
  let checked = 0;
  for (const seed of SEEDS) {
    for (const jump of jumpsOf(courseOf(seed, TEMPO.stageLength * STAGES))) {
      const { demand } = jump.target;
      if (!demand) continue;
      const where = `seed ${seed} ${jump.target.motif} at ${jump.target.at.toFixed(1)}`;
      assert.equal(cruiseWindow(jump, `air-${demand}`).ticks, 0, where);
      checked += 1;
    }
  }
  assert.ok(checked > 500, String(checked));
});
