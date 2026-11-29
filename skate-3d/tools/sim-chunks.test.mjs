// Chunk library and sequencer (spec 4.2 and 4.3, phase 5): 30 to 40 hand-made chunks with their
// metadata, at least one signature chunk per world, a cycle per stage that rises to a high point,
// no chunk twice in a row, a gate at every stage boundary, the world per stage and the remix from
// the fourth stage on.
import assert from "node:assert/strict";
import test from "node:test";

import { TEMPO } from "../sim/constants.mjs";
import { LESSON_CHUNKS } from "../sim/chunks/lessons.mjs";
import { buildAlone, chunkMeta } from "../sim/chunks/meta.mjs";
import {
  CHUNKS,
  STAGE_WORLDS,
  isRemix,
  remixPieces,
  worldOfStage,
} from "../sim/chunks/sequencer.mjs";
import { stageAt } from "../sim/physics.mjs";
import { courseWithProps } from "./lab/course-windows.mjs";

const SEEDS = Array.from({ length: 20 }, (_, index) => Math.imul(index + 1, 0x9e3779b9) >>> 0);
const STAGES = 6;
const LIBRARY = [...CHUNKS, ...LESSON_CHUNKS];

test("the library holds 30 to 40 chunks with unique ids and full metadata", () => {
  assert.ok(LIBRARY.length >= 30 && LIBRARY.length <= 40, String(LIBRARY.length));
  assert.equal(new Set(LIBRARY.map((chunk) => chunk.id)).size, LIBRARY.length);
  for (const chunk of LIBRARY) {
    assert.ok(chunk.difficulty >= 1 && chunk.difficulty <= 5, chunk.id);
    assert.ok(["any", ...STAGE_WORLDS].includes(chunk.world), chunk.id);
    assert.ok(chunk.pieces.length >= 1 && chunk.pieces.length <= 8, chunk.id);
    const meta = chunkMeta(chunk);
    for (const field of ["seconds", "metres", "rise", "required"])
      assert.ok(Number.isFinite(meta[field]), `${chunk.id} ${field}`);
  }
});

test("every world has a signature chunk with its own blocks", () => {
  const blocks = { jungle: ["mushroom", "crumble"], city: ["mover"], egypt: ["slope"] };
  for (const world of STAGE_WORLDS) {
    const signature = CHUNKS.filter(
      (chunk) => chunk.world === world && chunk.tags.includes("signature"),
    );
    assert.ok(signature.length >= 1, world);
    const kinds = signature.flatMap((chunk) => chunk.pieces.map((piece) => piece.kind ?? piece));
    assert.ok(blocks[world].some((kind) => kinds.includes(kind)), world);
  }
});

test("a chunk's declared inputs are the ones its jumps need", () => {
  for (const chunk of CHUNKS) {
    const { run } = buildAlone(chunk);
    const demands = new Set(run.entities.map((surface) => surface.demand).filter(Boolean));
    assert.deepEqual([...demands].sort(), [...chunk.inputs].sort(), chunk.id);
  }
});

test("a remix turns stones into pairs and the first free deck into the world's block", () => {
  const pieces = ["deck", "push", "deck", "brake", "rest"].map((kind) => ({ kind }));
  const kinds = (world) => remixPieces(pieces, world).map((piece) => piece.kind);
  assert.deepEqual(kinds("jungle"), ["deck", "push", "deck", "brake2", "rest"]);
  const free = ["rest", "deck", "rest"].map((kind) => ({ kind }));
  assert.deepEqual(remixPieces(free, "city").map((piece) => piece.kind), ["rest", "mover", "rest"]);
  assert.equal(isRemix(2), false);
  assert.equal(isRemix(3), true);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(worldOfStage), [
    "jungle", "city", "egypt", "jungle", "city", "egypt", "jungle",
  ]);
});

test("every stage ends with a gate at its boundary and rises to a high point", () => {
  for (const seed of SEEDS) {
    const { surfaces, props } = courseWithProps(seed, TEMPO.stageLength * STAGES + 100);
    const route = surfaces.filter((surface) => !surface.optional);
    for (let stage = 1; stage <= STAGES; stage++) {
      const boundary = stage * TEMPO.stageLength;
      const gate = props.find((prop) => prop.type === "gate" && Math.abs(prop.at - boundary) < 1);
      assert.ok(gate, `seed ${seed} stage ${stage}`);
      const chunks = new Set(
        route.filter((surface) => stageAt(surface.at) === stage - 1).map((surface) => surface.chunk),
      );
      const peaks = CHUNKS.filter((chunk) => chunk.role === "peak" && chunks.has(chunk.id));
      if (stage > 1) assert.ok(peaks.length >= 1, `seed ${seed} stage ${stage}: ${[...chunks]}`);
    }
  }
});

test("no chunk follows itself, and only the stage's world shows its own chunks", () => {
  for (const seed of SEEDS) {
    const route = courseWithProps(seed, TEMPO.stageLength * STAGES).surfaces.filter(
      (surface) => !surface.optional && surface.chunk,
    );
    const order = route
      .map((surface) => ({ chunk: surface.chunk, stage: stageAt(surface.at) }))
      .filter((entry, index, list) => index === 0 || entry.chunk !== list[index - 1].chunk);
    for (let index = 1; index < order.length; index++)
      if (!["filler", "warm-filler", "gate"].includes(order[index].chunk))
        assert.notEqual(order[index].chunk, order[index - 1].chunk, `seed ${seed}`);
    for (const { chunk, stage } of order) {
      const entry = CHUNKS.find((candidate) => candidate.id === chunk);
      if (!entry || entry.world === "any") continue;
      // A chunk laid just before the gate may reach into the next stage.
      assert.ok(
        [worldOfStage(stage), worldOfStage(Math.max(0, stage - 1))].includes(entry.world),
        `seed ${seed} ${chunk} in stage ${stage}`,
      );
    }
  }
});

// Phase 5 (2026-11-22): a count over 100 seeds showed 9 chunks that never came; the sequencer
// now leaves room for them. Beats mark the first jump of every chunk after the warm-up.
test("the sequencer uses every chunk of the library across seeds", () => {
  const used = new Set();
  const seeds = Array.from({ length: 100 }, (_, index) => Math.imul(index + 7, 0x85ebca6b) >>> 0);
  for (const seed of seeds)
    for (const surface of courseWithProps(seed, TEMPO.stageLength * STAGES).surfaces)
      if (surface.chunk) used.add(surface.chunk);
  const missing = CHUNKS.filter((chunk) => chunk.role !== "gate" && !used.has(chunk.id));
  assert.deepEqual(missing.map((chunk) => chunk.id), []);
});

test("every stage carries beats and a cassette, every run track posts", () => {
  for (const seed of SEEDS) {
    const { props } = courseWithProps(seed, TEMPO.stageLength * STAGES);
    for (let stage = 0; stage < STAGES; stage++) {
      const inStage = props.filter((prop) => stageAt(prop.at) === stage);
      const count = (type) => inStage.filter((prop) => prop.type === type).length;
      assert.ok(count("beat") >= 5, `seed ${seed} stage ${stage}: ${count("beat")} beats`);
      assert.equal(count("cassette"), 1, `seed ${seed} stage ${stage}`);
    }
    assert.ok(props.filter((prop) => prop.type === "post").length >= 3, `seed ${seed}`);
  }
});
