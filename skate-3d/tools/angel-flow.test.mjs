// From the crash to the angel section and the result card (spec 16.1, 16.2, 16.7): the transition
// timeline, skipping from 0.4 s until the shooter starts, the instant restart after a skip, the
// summed score and the records under their new key with a one-time takeover of the ride-v5 board.
import assert from "node:assert/strict";
import test from "node:test";

import { totalResult } from "../angel/score.mjs";
import {
  TRANSITION,
  afterCrashKey,
  dissolveAmount,
  riseHeight,
  transitionPhase,
} from "../angel/transition.mjs";
import {
  TOTAL_RECORDS_KEY,
  readTotalRecords,
  writeTotalRecord,
} from "../meta/records.mjs";
import { RECORDS_KEY } from "../sim/records.mjs";

const memory = () => {
  const map = new Map();
  return {
    map,
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, value),
  };
};

test("the transition runs crash, rise, dissolve and hands over at 2.2 s", () => {
  assert.deepEqual([0.1, 0.8, 1.6, 1.8, 2.19, 2.2].map(transitionPhase), [
    "crash",
    "rise",
    "rise",
    "dissolve",
    "dissolve",
    "done",
  ]);
  assert.equal(TRANSITION.total, 2.2);
  assert.equal(riseHeight(0.5), 0);
  assert.ok(riseHeight(1.2) > 0 && riseHeight(1.6) > riseHeight(1.2));
  assert.equal(dissolveAmount(1.6), 0);
  assert.equal(dissolveAmount(2.2), 1);
  assert.ok(dissolveAmount(1.95) > 0 && dissolveAmount(1.95) < 1);
});

test("Space, Enter or a tap skip from 0.4 s until the shooter starts", () => {
  const key = (age, step = "transition", angel = true) =>
    afterCrashKey({ age, step, angel });
  assert.equal(key(0.1), "none");
  assert.equal(key(0.39), "none");
  assert.equal(key(0.4), "skip");
  assert.equal(key(2.1), "skip");
  assert.equal(key(2.3, "shooter"), "none");
});

test("after a skip the next key restarts at once; without angel mode 3.7 holds", () => {
  assert.equal(
    afterCrashKey({ age: 0.41, step: "card", angel: true }),
    "restart",
  );
  assert.equal(
    afterCrashKey({ age: 0.2, step: "transition", angel: false }),
    "none",
  );
  assert.equal(
    afterCrashKey({ age: 0.4, step: "transition", angel: false }),
    "restart",
  );
  assert.equal(
    afterCrashKey({ age: 5, step: "card", angel: false }),
    "restart",
  );
});

test("skate and angel points add up; a skipped section counts zero", () => {
  const skate = { score: 1234, distance: 410, combo: 3, bestLine: "Kickflip" };
  const flown = totalResult(skate, {
    score: 567,
    kills: 9,
    time: 31.4,
    bestChain: 5,
  });
  assert.equal(flown.score, 1801);
  assert.equal(flown.skate, 1234);
  assert.equal(flown.angel, 567);
  assert.equal(flown.skipped, false);
  assert.equal(flown.kills, 9);
  assert.equal(flown.distance, 410);
  const skipped = totalResult(skate, null);
  assert.equal(skipped.score, 1234);
  assert.equal(skipped.angel, 0);
  assert.equal(skipped.skipped, true);
});

test("records move to a new key and take the ride-v5 board over once", () => {
  assert.equal(TOTAL_RECORDS_KEY, "jungle-ride-3d-ride-v5-angel-v1");
  const storage = memory();
  const old = JSON.stringify([{ name: "ALT", score: 900, distance: 300 }]);
  storage.setItem(`${RECORDS_KEY}:endless`, old);
  assert.deepEqual(
    readTotalRecords(storage).map((entry) => entry.score),
    [900],
  );
  writeTotalRecord(storage, "NEU", {
    score: 1500,
    skate: 1000,
    angel: 500,
    distance: 200,
  });
  const records = readTotalRecords(storage);
  assert.deepEqual(
    records.map((entry) => entry.name),
    ["NEU", "ALT"],
  );
  assert.deepEqual([records[0].skate, records[0].angel], [1000, 500]);
  assert.equal(
    storage.getItem(`${RECORDS_KEY}:endless`),
    old,
    "old board untouched",
  );
  storage.setItem(
    `${RECORDS_KEY}:endless`,
    JSON.stringify([{ name: "SPÄT", score: 99999 }]),
  );
  assert.equal(
    readTotalRecords(storage)[0].name,
    "NEU",
    "taken over only once",
  );
  assert.deepEqual(readTotalRecords(storage, "daily-2026-11-22"), []);
});
