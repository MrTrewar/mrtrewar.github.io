// Which piece plays (phase 6 round 2, user 2026-11-28: "mehr auswahl"): the pieces of a world and
// of the angel section take turns. A new run, a stage gate and a new angel flight bring the next
// piece, never the same twice in a row; a run that starts from the start screen keeps the piece
// that plays there; nothing changes within one stage.
import assert from "node:assert/strict";
import test from "node:test";

import { SongDirector, SongRotation } from "../audio/song-rotation.mjs";
import { SONG_GROUPS, groupOfWorld } from "../audio/songs/index.mjs";

const SEEDS = Object.freeze([0, 1, 7, 2026, 3892833116, 4294967295]);

test("every world has at least three pieces and the angel two", () => {
  for (const group of ["jungle", "neon", "dunes"])
    assert.ok(SONG_GROUPS[group].length >= 3, group);
  assert.ok(SONG_GROUPS.angel.length >= 2);
  assert.deepEqual([0, 1, 2, 7].map(groupOfWorld), [
    "jungle",
    "neon",
    "dunes",
    "jungle",
  ]);
});

test("the rotation never gives the same piece twice in a row and reaches every piece", () => {
  for (const seed of SEEDS) {
    const rotation = new SongRotation(SONG_GROUPS);
    rotation.seed(seed);
    for (const [group, ids] of Object.entries(SONG_GROUPS)) {
      const heard = [rotation.current(group)];
      for (let turn = 0; turn < 12; turn++) heard.push(rotation.advance(group));
      for (let index = 1; index < heard.length; index++)
        assert.notEqual(
          heard[index],
          heard[index - 1],
          `${group} seed ${seed}`,
        );
      assert.deepEqual([...new Set(heard)].sort(), [...ids].sort());
    }
  }
});

test("the seed only decides where each group starts", () => {
  const starts = new Set();
  for (let seed = 0; seed < 60; seed++) {
    const rotation = new SongRotation(SONG_GROUPS);
    rotation.seed(seed);
    starts.add(
      Object.keys(SONG_GROUPS)
        .map((group) => rotation.current(group))
        .join(" "),
    );
    const again = new SongRotation(SONG_GROUPS);
    again.seed(seed);
    assert.equal(again.current("jungle"), rotation.current("jungle"));
  }
  assert.ok(starts.size >= 20, `${starts.size} different starts`);
});

// A session as app/sound.mjs sees it: [scene, world, entry].
function play(director, visits) {
  return visits.map(([scene, world, entry]) =>
    director.songFor({
      scene,
      group: scene === "angel" ? "angel" : groupOfWorld(world),
      entry,
      seed: 5,
    }),
  );
}

test("a run from the start screen keeps its piece, every later run takes the next", () => {
  const director = new SongDirector(SONG_GROUPS);
  const [menu, first, same, second, third] = play(director, [
    ["menu", 0],
    ["ride", 0, "run 1 stage 0"],
    ["ride", 0, "run 1 stage 0"],
    ["ride", 0, "run 2 stage 0"],
    ["ride", 0, "run 3 stage 0"],
  ]);
  assert.equal(first, menu, "the filter just opens");
  assert.equal(same, first, "no change within a stage");
  assert.notEqual(second, first);
  assert.notEqual(third, second);
  assert.ok(SONG_GROUPS.jungle.includes(third));
});

test("every stage gate brings another piece of the world it leads to", () => {
  const director = new SongDirector(SONG_GROUPS);
  const visits = [];
  for (let stage = 0; stage < 12; stage++)
    visits.push(["ride", stage % 3, `run 1 stage ${stage}`]);
  const heard = play(director, visits);
  heard.forEach((song, stage) =>
    assert.ok(SONG_GROUPS[groupOfWorld(stage % 3)].includes(song), song),
  );
  // The same world comes back every third stage: never with the piece of its last visit.
  for (let stage = 3; stage < heard.length; stage++)
    assert.notEqual(heard[stage], heard[stage - 3], `stage ${stage}`);
  // Stages in one world (a free run with a fixed world) also change at every gate.
  const fixed = play(
    new SongDirector(SONG_GROUPS),
    [0, 1, 2, 3].map((stage) => ["ride", 1, `run 1 stage ${stage}`]),
  );
  for (let stage = 1; stage < fixed.length; stage++)
    assert.notEqual(fixed[stage], fixed[stage - 1]);
});

test("angel flights alternate, and the start screen after a run moves on too", () => {
  const director = new SongDirector(SONG_GROUPS);
  const heard = play(director, [
    ["ride", 0, "run 1 stage 0"],
    ["angel", 0, "flight 1"],
    ["ride", 0, "run 2 stage 0"],
    ["angel", 0, "flight 2"],
    ["menu", 0],
    ["ride", 0, "run 3 stage 0"],
  ]);
  assert.notEqual(heard[3], heard[1], "second flight, other piece");
  assert.notEqual(heard[2], heard[0], "second run, other piece");
  assert.notEqual(heard[4], heard[2], "start screen after a run");
  assert.equal(heard[5], heard[4], "carried into the run");
});
