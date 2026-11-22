// Provisional ride-v5 generator: gap rule of spec 4.2 with the ride-v4 motifs. Replaces the
// ride-v4 course tests of precision-lines.test.mjs and wild-lines.test.mjs.
import assert from "node:assert/strict";
import test from "node:test";

import { FIXED_STEP, PHYSICS, TEMPO } from "../sim/constants.mjs";
import { COURSE, extendCourse, ruleGap } from "../sim/generator.mjs";
import { expectedBase, stageAt, stageBase } from "../sim/physics.mjs";
import { Run } from "../sim/run.mjs";
import { planJump } from "./course-driver.mjs";

const SEEDS = Array.from(
  { length: 30 },
  (_, index) => Math.imul(index + 1, 0x9e3779b9) >>> 0,
);
const farEdge = (surface) => surface.at + surface.length / 2;
const nearEdge = (surface) => surface.at - surface.length / 2;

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

test("gaps follow the gap rule for the middle flow stage", () => {
  for (const seed of SEEDS) {
    const route = courseTo(seed, 3200).filter((surface) => !surface.optional);
    for (let index = 1; index < route.length; index++) {
      const previous = route[index - 1];
      const surface = route[index];
      const end = farEdge(previous);
      const middle = expectedBase(end) * TEMPO.flowFactors[1];
      const top = stageBase(stageAt(end)) * TEMPO.flowFactors[2];
      const gap = nearEdge(surface) - end;
      const expected = ruleGap(
        middle,
        top,
        surface.length,
        surface.y - previous.y,
      );
      assert.ok(Math.abs(gap - expected) < 1e-9, `seed ${seed} at ${end}`);
      assert.ok(gap >= COURSE.minGap - 1e-9);
    }
  }
});

test("targets are at least 0.32 s (precision) or 0.6 s (normal) of top tempo long", () => {
  for (const seed of SEEDS) {
    for (const surface of courseTo(seed, 3200)) {
      if (surface.optional || surface.motif === "start") continue;
      const top = stageBase(stageAt(nearEdge(surface))) * TEMPO.flowFactors[2];
      const minimum = surface.motif === "precision" ? 0.32 : 0.6;
      assert.ok(
        surface.length >= minimum * top - 1e-9,
        `${surface.motif} ${surface.length}`,
      );
    }
  }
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

test("a geometry-aware rider without push reaches six stages on both routes", () => {
  for (const wild of [false, true]) {
    for (const seed of SEEDS.slice(0, 12)) {
      const run = new Run(seed);
      while (!run.dead && run.distance < TEMPO.stageLength * 6) {
        run.setAction("jump", Boolean(planJump(run, wild)?.jump));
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
