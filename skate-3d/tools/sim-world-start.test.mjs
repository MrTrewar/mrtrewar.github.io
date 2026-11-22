// Phase 5 part 2: measurement and capture runs may start in Neon or the Dunes (`?world=`, never
// shown to players). The option shifts the world of every stage; tempo, remix and the gate
// boundaries stay those of the stage, and without the option nothing changes.
import assert from "node:assert/strict";
import test from "node:test";

import { TEMPO } from "../sim/constants.mjs";
import { extendCourse } from "../sim/generator.mjs";
import { Run } from "../sim/run.mjs";
import { WORLD_CHUNKS } from "../sim/chunks/worlds.mjs";

const chunksOf = (run) => new Set(run.entities.map((entity) => entity.chunk));
const idsOf = (world) =>
  new Set(WORLD_CHUNKS.filter((chunk) => chunk.world === world).map((chunk) => chunk.id));

function rideCourse(run, metres) {
  run.distance = metres;
  extendCourse(run);
}

test("a world shift starts the run in that world and keeps the order of the worlds", () => {
  const run = new Run(5, () => {}, { worldShift: 1 });
  assert.equal(run.worldIndex, 1);
  run.distance = TEMPO.stageLength;
  assert.equal(run.worldIndex, 2);
  run.distance = TEMPO.stageLength * 2;
  assert.equal(run.worldIndex, 0);
});

test("the course of a shifted run uses the chunks of its world, never those of the jungle", () => {
  for (const [shift, world] of [[1, "city"], [2, "egypt"]]) {
    const own = idsOf(world);
    const jungle = idsOf("jungle");
    let seen = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const run = new Run(seed * 7919, () => {}, { worldShift: shift });
      rideCourse(run, TEMPO.stageLength - 160);
      const used = [...chunksOf(run)].filter((id) => id && id !== "gate");
      assert.ok(!used.some((id) => jungle.has(id)), `${world} ${seed}: ${used}`);
      seen += used.filter((id) => own.has(id)).length;
    }
    assert.ok(seen > 0, world);
  }
});

test("without the option the course is the same as before", () => {
  const a = new Run(424242);
  const b = new Run(424242, () => {}, { worldShift: 0 });
  rideCourse(a, 900);
  rideCourse(b, 900);
  assert.deepEqual(a.entities, b.entities);
  assert.equal(new Run(424242).worldIndex, 0);
});
