// Provisional ride-v5 generator: gap rule of spec 4.2 with the ride-v4 motifs, since gate C with
// push gaps and brake pairs. Replaces the ride-v4 course tests of precision-lines.test.mjs and
// wild-lines.test.mjs.
import assert from "node:assert/strict";
import test from "node:test";

import { BOOST, FIXED_STEP, PHYSICS, PUSH, TEMPO } from "../sim/constants.mjs";
import { COURSE, extendCourse, ruleGap, stageShare } from "../sim/generator.mjs";
import { brakeSpan, pushGap, stoneGap } from "../sim/obstacles.mjs";
import { expectedBase, stageAt, stageBase } from "../sim/physics.mjs";
import { Run } from "../sim/run.mjs";
import { drive, planJump } from "./course-driver.mjs";

const SEEDS = Array.from(
  { length: 30 },
  (_, index) => Math.imul(index + 1, 0x9e3779b9) >>> 0,
);
const farEdge = (surface) => surface.at + surface.length / 2;
const nearEdge = (surface) => surface.at - surface.length / 2;

// Index of the first stone of the stone run that `index` belongs to.
function chainStart(route, index) {
  let first = index;
  while (route[first - 1]?.motif === "stone") first -= 1;
  return first;
}

function courseTo(seed, distance) {
  const run = new Run(seed);
  const all = [...run.entities];
  for (let position = 0; position <= distance; position += 50) {
    run.distance = position;
    extendCourse(run);
    for (const entity of run.entities)
      if (!all.includes(entity)) all.push(entity);
  }
  return all.sort((a, b) => a.at - b.at);
}

test("the course depends only on the seed and the position", () => {
  const a = new Run(322);
  const b = new Run(322);
  a.points = 15000;
  a.flow.value = 90;
  a.setAction("push", true);
  a.distance = b.distance = 1800;
  extendCourse(a);
  extendCourse(b);
  assert.deepEqual(a.entities, b.entities);
  assert.notDeepEqual(new Run(323).entities, b.entities.slice(0, 3));
});

// Gate C: the gap rule holds for jumps without a demand; push gaps, stones and brake targets
// follow sim/obstacles.mjs (their behaviour is tested in sim-obstacles.test.mjs).
test("every gap follows its rule: gap rule, push gap, stone gap or brake span", () => {
  for (const seed of SEEDS) {
    const route = courseTo(seed, 3200).filter((surface) => !surface.optional);
    for (let index = 1; index < route.length; index++) {
      const previous = route[index - 1];
      const surface = route[index];
      const end = farEdge(previous);
      const cruise = expectedBase(end);
      const rise = surface.y - previous.y;
      const gap = nearEdge(surface) - end;
      const where = `seed ${seed} ${surface.motif} at ${end.toFixed(1)}`;
      if (surface.demand === "brake") {
        // Stones and brake target are sized at the take-off before the first stone.
        const pairCruise = expectedBase(farEdge(route[chainStart(route, index) - 1]));
        const span = farEdge(surface) - nearEdge(previous);
        assert.ok(Math.abs(span - brakeSpan(pairCruise, rise)) < 1e-9, where);
      } else {
        // After a brake target the rule uses the braked tempo (the rider may still brake there).
        const ruleTempo =
          previous.motif === "brake" ? cruise * PUSH.min : cruise * TEMPO.flowFactors[1];
        const expected =
          surface.motif === "push"
            ? pushGap(cruise, rise)
            : surface.motif === "stone"
              ? Math.max(COURSE.minGap, stoneGap(cruise, rise, surface.length))
              : ruleGap(
                  ruleTempo,
                  stageBase(stageAt(end)) * TEMPO.flowFactors[2] * (1 + BOOST.max),
                  surface.length,
                  rise,
                );
        assert.ok(Math.abs(gap - expected) < 1e-9, where);
      }
      assert.ok(gap >= COURSE.minGap - 1e-9, where);
    }
  }
});

// Gate C: normal targets shrink per stage (COURSE.tightenPerStage) down to the spec minimum of
// 0.5 s; the test asked for 0.6 s before, the spec has always said 0.5 s.
test("targets are at least 0.32 s (precision) or 0.5 s (normal) of top tempo long", () => {
  for (const seed of SEEDS) {
    const route = courseTo(seed, 3200).filter((surface) => !surface.optional);
    for (let index = 1; index < route.length; index++) {
      const surface = route[index];
      // Lengths are set at the take-off edge before the target (stones and brake: before the run).
      const back = ["stone", "brake"].includes(surface.motif)
        ? chainStart(route, index) - 1
        : index - 1;
      const at = farEdge(route[back]);
      if (["stone", "brake"].includes(surface.motif)) {
        assert.ok(surface.length >= 0.3 * expectedBase(at) - 1e-9, surface.motif);
        continue;
      }
      const top = stageBase(stageAt(at)) * TEMPO.flowFactors[2] * (1 + BOOST.max);
      const minimum = surface.motif === "precision" ? 0.32 : COURSE.normalMin;
      assert.ok(
        surface.length >= minimum * top - 1e-9,
        `${surface.motif} ${surface.length}`,
      );
    }
  }
});

test("normal targets get shorter from stage to stage, never below 0.5 s", () => {
  const share = (stage) => stageShare(stage) * COURSE.normal[0];
  assert.equal(stageShare(0), 1);
  assert.ok(share(1) < share(0));
  assert.ok(stageShare(9) >= COURSE.tightestShare);
  const longest = (stage) =>
    Math.max(COURSE.normalMin, stageShare(stage) * (COURSE.normal[0] + COURSE.normal[1]));
  assert.ok(longest(5) < longest(0));
});

test("the warm-up holds no precision targets, rails or forks", () => {
  for (const seed of SEEDS) {
    const early = courseTo(seed, 0).filter(
      (surface) => nearEdge(surface) < COURSE.warmupMeters,
    );
    assert.ok(
      early.every((surface) =>
        ["start", "deck", "rest"].includes(surface.motif),
      ),
    );
  }
});

test("upper rails are reachable by a full jump", () => {
  const reach =
    (PHYSICS.jumpVelocity * PHYSICS.jumpVelocity) / (2 * PHYSICS.gravity);
  for (const seed of SEEDS) {
    const all = courseTo(seed, 1500);
    for (const rail of all.filter((surface) => surface.optional)) {
      const lower = all.find(
        (surface) =>
          surface.route === "safe" &&
          Math.abs(farEdge(surface) - farEdge(rail)) < 1e-9,
      );
      assert.ok(lower);
      assert.ok(rail.y - lower.y < reach - 0.5);
    }
  }
});

// Until gate C a rider who only jumped by geometry reached six stages; since gate C one who only
// jumps fails at the first push gap or brake pair, and one who follows the markings gets through.
test("a rider who follows the markings reaches six stages on both routes", () => {
  for (const wild of [false, true]) {
    for (const seed of SEEDS.slice(0, 12)) {
      const run = new Run(seed);
      while (!run.dead && run.distance < TEMPO.stageLength * 6) {
        const { axis, jump } = drive(run, wild);
        run.setAction("push", axis > 0);
        run.setAction("brake", axis < 0);
        run.setAction("jump", jump);
        run.tick(FIXED_STEP);
      }
      assert.equal(
        run.dead,
        false,
        `seed ${seed} wild ${wild} at ${run.distance.toFixed(1)} m`,
      );
      assert.ok(run.stats.rails >= 3);
    }
  }
});

test("a rider who only jumps does not get far past the warm-up", () => {
  for (const seed of SEEDS.slice(0, 12)) {
    const run = new Run(seed);
    while (!run.dead && run.time < 60) {
      run.setAction("jump", Boolean(planJump(run, false)?.jump));
      run.tick(FIXED_STEP);
    }
    assert.equal(run.dead, true, `seed ${seed}`);
    assert.ok(run.time < 20, `seed ${seed}: ${run.time.toFixed(1)} s`);
  }
});
