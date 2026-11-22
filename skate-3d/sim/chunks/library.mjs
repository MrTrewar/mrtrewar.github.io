// Chunk library, shared part (spec 4.2): hand-made sections of 2 to 8 pieces for every world.
// A chunk: { id, world, role, difficulty 1-5, minStage, tags, inputs, pieces }.
//   role:   warm (no required input), build, peak (the high point of a cycle), gate, lesson; the
//           rest after the high point is the long gate platform (sequencer.mjs)
//   inputs: the tempo inputs its jumps need (tools/chunks.test.mjs checks them against a build)
//   pieces: piece kinds (pieces.mjs, blocks.mjs); { kind, beats: true } adds beats on the jump
// World chunks with the signatures are in worlds.mjs, the lessons of the "Erste Line" in
// lessons.mjs. Lengths, heights and the share of required inputs are measured (meta.mjs).
const beats = (kind) => Object.freeze({ kind, beats: true });
// A block piece reached over a push gap (its deck is the push target).
const pushed = (kind) => Object.freeze({ kind, push: true });

const chunk = (id, role, difficulty, inputs, pieces, extra = {}) =>
  Object.freeze({
    id,
    world: "any",
    role,
    difficulty,
    minStage: 0,
    tags: [],
    inputs: Object.freeze(inputs),
    pieces: Object.freeze(pieces),
    ...extra,
  });

export const SHARED_CHUNKS = Object.freeze([
  // Warm-up: free jumps only, the first 170 m of a run and the opening of a stage.
  chunk("warm-decks", "warm", 1, [], [beats("deck"), "rest", "deck"]),
  chunk("warm-log", "warm", 1, [], ["deck", "log", "rest"]),
  chunk("warm-rail", "warm", 1, [], ["rest", "rail", "rest"]),
  chunk("warm-kicker", "warm", 1, [], ["deck", "kicker", "rest"]),
  chunk("warm-beats", "warm", 1, [], [beats("deck"), "rest", beats("deck")]),
  // Build-up: push gaps and brake stones between free jumps and blocks.
  chunk("push-stones", "build", 2, ["push", "brake"], [
    "push", "brake2", "rest",
  ]),
  chunk("push-rail-brake", "build", 2, ["push", "brake"], [
    "push", "rail", "brake", "rest",
  ]),
  chunk("rail-between", "build", 3, ["push"], [
    "push", "rail", "push", "rest",
  ]),
  chunk("fork-line", "build", 3, ["push", "brake"], [
    "push", "fork", "push", "brake", "rest",
  ], { tags: ["fork"] }),
  chunk("precision-line", "build", 3, ["push"], [
    "push", "push", "precision", "rest",
  ]),
  chunk("kicker-push", "build", 2, ["push"], [
    "push", "kicker", "push", "rest",
  ]),
  chunk("box-push", "build", 2, ["push"], [
    "push", pushed("block"), "push", "rest",
  ]),
  chunk("box-stones", "build", 3, ["push", "brake"], [
    pushed("block"), "brake2", "rest",
  ]),
  chunk("kicker-fork", "build", 2, ["push"], [
    pushed("kicker"), "fork", "push", "rest",
  ], { tags: ["fork"] }),
  chunk("beat-line", "build", 2, ["push", "brake"], [
    beats("push"), beats("rest"), "brake2", "rest",
  ]),
  chunk("rail-kicker", "build", 3, ["push"], [
    "push", "rail", pushed("kicker"), "push", "rest",
  ]),
  chunk("push-pair", "build", 1, ["push"], [beats("push"), "push", "rest"]),
  chunk("push-brake", "build", 2, ["push", "brake"], ["push", "brake", "rest"]),
  chunk("kicker-hop", "warm", 1, [], ["kicker", "rest"]),
  // Peaks of the shared pool (from stage 2 or later): dense inputs.
  chunk("push-triple", "peak", 4, ["push", "brake"], [
    "push", "push", "push", "brake", "rest",
  ], { minStage: 2 }),
  chunk("rail-push-push", "peak", 4, ["push"], [
    "push", "rail", "push", "push", "rest",
  ], { minStage: 2 }),
  chunk("box-kicker", "peak", 4, ["push"], [
    "push", pushed("block"), pushed("kicker"), "deck", "rest",
  ], { minStage: 1 }),
  chunk("wild-mix", "peak", 5, ["push", "brake"], [
    "push", "fork", "fork-exit", "push", "brake2", "rest",
  ], { minStage: 3, tags: ["fork"] }),
  // The gate at the end of every stage (the sequencer lays it at the stage boundary).
  // (boundary 0: measured alone it is a plain long platform; the sequencer passes the boundary.)
  chunk("gate", "gate", 1, [], [Object.freeze({ kind: "gate", boundary: 0 })]),
]);
