// Missions (meta/missions.mjs, meta/mission-sets.mjs): three active at a time, 45 in 15 sets in a
// fixed order, a finished set raises the sponsor level.
import assert from "node:assert/strict";
import test from "node:test";

import { MISSIONS } from "../i18n/missions.de.mjs";
import { newCounters } from "../meta/mission-counters.mjs";
import { MISSION_SETS, SET_SIZE, TOP_LEVEL } from "../meta/mission-sets.mjs";
import {
  activeSet,
  checkProgress,
  missionStatus,
  newProgress,
  newlyDone,
  settleRun,
} from "../meta/missions.mjs";

const ALL = MISSION_SETS.flatMap((set) => set.missions);
const BEST_VALUE = ["stage", "score", "bestBank", "bestLinks", "flowPeak"];
const did = (changes) => ({ ...newCounters(), ...changes });
const byId = (status, id) => status.find((mission) => mission.id === id);
// A run that fulfils every mission of the active set.
const everything = (progress) =>
  did(
    Object.fromEntries(
      activeSet(progress).missions.map((mission) => [
        mission.counter,
        mission.target,
      ]),
    ),
  );

test("there are 45 missions in 15 sets of three", () => {
  assert.equal(MISSION_SETS.length, 15);
  assert.equal(TOP_LEVEL, 15);
  assert.equal(ALL.length, 45);
  for (const set of MISSION_SETS) assert.equal(set.missions.length, SET_SIZE);
});

test("every mission has its own id, a text and a counter that exists", () => {
  assert.equal(new Set(ALL.map((mission) => mission.id)).size, ALL.length);
  const counters = newCounters();
  for (const mission of ALL) {
    assert.equal(typeof MISSIONS.labels[mission.id], "string", mission.id);
    assert.ok(mission.counter in counters, mission.id);
    assert.ok(Number.isSafeInteger(mission.target) && mission.target > 0);
  }
  assert.equal(Object.keys(MISSIONS.labels).length, ALL.length);
});

test("every set opens with a mechanic no earlier set asked for", () => {
  const fresh = MISSION_SETS.map((set) => {
    const { counter, target } = set.missions[0];
    return `${counter}:${target}`;
  });
  assert.equal(new Set(fresh).size, fresh.length);
});

test("counters that keep a best value are only asked for within one run", () => {
  for (const mission of ALL)
    if (BEST_VALUE.includes(mission.counter))
      assert.equal(mission.span, "run", mission.id);
});

test("no mission is fulfilled before the first run", () => {
  for (let level = 0; level < TOP_LEVEL; level++) {
    const status = missionStatus({ ...newProgress(), level });
    assert.ok(
      status.every((mission) => !mission.done),
      MISSION_SETS[level].id,
    );
  }
});

test("a new player has the three missions of the first set", () => {
  const status = missionStatus(newProgress());
  assert.deepEqual(
    status.map((mission) => mission.id),
    ["s01-flip", "s01-jumps", "s01-distance"],
  );
  assert.deepEqual(
    status.map((mission) => mission.fresh),
    [true, false, false],
  );
});

test("a mission within one run shows what this run did", () => {
  const status = missionStatus(newProgress(), did({ distance: 120 }));
  assert.equal(byId(status, "s01-distance").value, 120);
  assert.equal(byId(status, "s01-distance").done, false);
});

test("a mission within one run starts again with the next run", () => {
  const { progress } = settleRun(newProgress(), did({ distance: 120 }));
  assert.equal(byId(missionStatus(progress), "s01-distance").value, 0);
});

test("a mission over several runs adds the runs up", () => {
  const first = settleRun(newProgress(), did({ jumps: 4 })).progress;
  const status = missionStatus(first, did({ jumps: 3 }));
  assert.equal(byId(status, "s01-jumps").value, 7);
  const second = settleRun(first, did({ jumps: 6 })).progress;
  assert.equal(byId(missionStatus(second), "s01-jumps").done, true);
});

test("a fulfilled mission stays fulfilled in later runs", () => {
  const { progress } = settleRun(newProgress(), did({ flips: 1 }));
  assert.deepEqual(progress.done, ["s01-flip"]);
  assert.equal(byId(missionStatus(progress), "s01-flip").done, true);
  const later = settleRun(progress, did({})).progress;
  assert.deepEqual(later.done, ["s01-flip"]);
});

test("the value never shows more than the target", () => {
  const status = missionStatus(newProgress(), did({ jumps: 99 }));
  assert.equal(byId(status, "s01-jumps").value, 10);
});

test("a mission fulfilled in the run is reported once", () => {
  const counters = did({ flips: 1 });
  assert.deepEqual(newlyDone(newProgress(), counters), ["s01-flip"]);
  assert.deepEqual(newlyDone(newProgress(), counters, ["s01-flip"]), []);
});

test("a mission fulfilled in an earlier run is not reported again", () => {
  const { progress } = settleRun(newProgress(), did({ flips: 1 }));
  assert.deepEqual(newlyDone(progress, did({ flips: 2 })), []);
});

test("two of three missions do not finish the set", () => {
  const result = settleRun(newProgress(), did({ flips: 1, jumps: 10 }));
  assert.equal(result.finished, null);
  assert.equal(result.progress.level, 0);
});

test("the third mission finishes the set and raises the sponsor level", () => {
  const result = settleRun(newProgress(), everything(newProgress()));
  assert.equal(result.progress.level, 1);
  assert.equal(result.finished.id, "flip");
  assert.deepEqual(result.reward, { kind: "deck", id: "moss" });
});

test("after a finished set the next three missions are active and open", () => {
  const { progress } = settleRun(newProgress(), everything(newProgress()));
  const status = missionStatus(progress);
  assert.deepEqual(
    status.map((mission) => mission.id),
    ["s02-grind", "s02-beats", "s02-tricks"],
  );
  assert.ok(status.every((mission) => mission.value === 0));
});

test("a run finishes one set at most, the next set starts with the next run", () => {
  const huge = did({
    flips: 9,
    jumps: 99,
    distance: 9999,
    grinds: 9,
    beats: 99,
    tricks: 99,
  });
  assert.equal(settleRun(newProgress(), huge).progress.level, 1);
});

test("the sets come in their fixed order up to sponsor level 15", () => {
  const seen = [];
  let progress = newProgress();
  for (let run = 0; run < TOP_LEVEL; run++) {
    seen.push(activeSet(progress).id);
    progress = settleRun(progress, everything(progress)).progress;
  }
  assert.deepEqual(
    seen,
    MISSION_SETS.map((set) => set.id),
  );
  assert.equal(progress.level, 15);
});

test("after the last set no mission is active and nothing more is booked", () => {
  const top = { ...newProgress(), level: TOP_LEVEL };
  assert.equal(activeSet(top), null);
  assert.deepEqual(missionStatus(top), []);
  const result = settleRun(top, did({ flips: 3 }));
  assert.equal(result.progress.level, TOP_LEVEL);
  assert.equal(result.finished, null);
});

test("the three board challenges live on as missions with their board as the reward", () => {
  const reward = (id) =>
    MISSION_SETS.find((set) =>
      set.missions.some((mission) => mission.id === id),
    ).reward;
  const mission = (id) => ALL.find((entry) => entry.id === id);
  assert.deepEqual(reward("s06-grinds"), { kind: "deck", id: "rails" });
  assert.equal(mission("s06-grinds").counter, "grinds");
  assert.equal(mission("s06-grinds").target, 3);
  assert.deepEqual(reward("s05-perfect"), { kind: "deck", id: "perfect" });
  assert.equal(mission("s05-perfect").target, 5);
  assert.deepEqual(reward("s12-specials"), { kind: "deck", id: "risky" });
  assert.equal(mission("s12-specials").target, 3);
});

test("stored progress with made-up ids or values is cut back to what is valid", () => {
  const progress = checkProgress({
    level: 0,
    done: ["s01-flip", "s09-cassette", "made-up"],
    totals: { "s01-jumps": 4, "s01-distance": 150, "s02-beats": 9, x: 1 },
  });
  assert.deepEqual(progress.done, ["s01-flip"]);
  assert.deepEqual(progress.totals, { "s01-jumps": 4 });
});

test("stored totals outside a mission's range are dropped", () => {
  for (const value of [-3, 2.5, 10, 1e9, "4", null]) {
    const progress = checkProgress({
      level: 0,
      done: [],
      totals: { "s01-jumps": value },
    });
    assert.deepEqual(progress.totals, {}, String(value));
  }
});

test("a stored level outside 0 to 15 gives a fresh start", () => {
  for (const level of [-1, 16, 2.5, "3", null, undefined])
    assert.deepEqual(
      checkProgress({ level, done: [], totals: {} }),
      newProgress(),
    );
  assert.deepEqual(checkProgress(null), newProgress());
  assert.deepEqual(checkProgress("level 9"), newProgress());
});
