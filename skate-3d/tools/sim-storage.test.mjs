// ride-v5 storage keys, records and board colours taken over from side-jungle-v4. Replaces the
// storage tests of wild-lines.test.mjs and simulation.test.mjs. The daily course moved to
// daily.test.mjs, the ghost (an input log since phase 7) to ghost.test.mjs.
import assert from "node:assert/strict";
import test from "node:test";

import {
  CHALLENGES,
  LEGACY_PROGRESS_KEY,
  PROGRESS_KEY,
  completeChallenges,
  readProgress,
  saveProgress,
} from "../progress.mjs";
import { RULESET } from "../sim/constants.mjs";
import { RECORDS_KEY, readRecords, writeRecord } from "../sim/records.mjs";

const memory = () => {
  const map = new Map();
  return {
    map,
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, value),
  };
};

test("ride-v5 has its own storage keys", () => {
  assert.equal(RULESET, "ride-v5");
  assert.equal(RECORDS_KEY, "jungle-ride-3d-ride-v5");
  assert.equal(PROGRESS_KEY, "jungle-ride:ride-v5:progress");
});

test("unlocked board colours of side-jungle-v4 are taken over, old data stays", () => {
  const storage = memory();
  const old = JSON.stringify({
    unlocked: ["rails", "risky"],
    selected: "risky",
  });
  storage.setItem(LEGACY_PROGRESS_KEY, old);
  storage.setItem(
    "jungle-ride-3d-side-jungle-v4:endless",
    JSON.stringify([{ name: "OLD", score: 9000 }]),
  );
  assert.deepEqual(readProgress(storage), {
    unlocked: ["rails", "risky"],
    selected: "risky",
  });
  const next = completeChallenges(readProgress(storage), {
    perfect: 5,
    rails: 0,
    specials: 0,
  });
  saveProgress(storage, next);
  assert.deepEqual(readProgress(storage).unlocked, [
    "rails",
    "risky",
    "perfect",
  ]);
  assert.equal(storage.getItem(LEGACY_PROGRESS_KEY), old);
  assert.deepEqual(
    readRecords(storage),
    [],
    "old records are not mixed into ride-v5",
  );
  assert.equal(
    JSON.parse(storage.getItem("jungle-ride-3d-side-jungle-v4:endless"))[0]
      .score,
    9000,
  );
});

test("once ride-v5 progress exists, the old key is ignored", () => {
  const storage = memory();
  storage.setItem(
    LEGACY_PROGRESS_KEY,
    JSON.stringify({ unlocked: ["rails"], selected: "rails" }),
  );
  saveProgress(storage, { unlocked: [], selected: "default" });
  assert.deepEqual(readProgress(storage), {
    unlocked: [],
    selected: "default",
  });
});

test("corrupt or blocked progress falls back to the original board", () => {
  const storage = memory();
  storage.setItem(
    PROGRESS_KEY,
    JSON.stringify({ unlocked: ["made-up"], selected: "made-up" }),
  );
  assert.deepEqual(readProgress(storage), {
    unlocked: [],
    selected: "default",
  });
  storage.setItem(PROGRESS_KEY, "invalid json");
  assert.deepEqual(readProgress(storage), {
    unlocked: [],
    selected: "default",
  });
  assert.deepEqual(
    readProgress({
      getItem() {
        throw new Error("blocked");
      },
    }),
    { unlocked: [], selected: "default" },
  );
});

test("challenges count specials instead of pro tricks and keep their colours", () => {
  assert.deepEqual(
    CHALLENGES.map((c) => c.id),
    ["rails", "perfect", "risky"],
  );
  assert.equal(CHALLENGES[2].stat, "specials");
  assert.equal(CHALLENGES[2].label, "3 Specials landen");
  const done = completeChallenges(
    { unlocked: [], selected: "default" },
    { rails: 3, perfect: 1, specials: 3 },
  );
  assert.deepEqual(done.unlocked, ["rails", "risky"]);
});

test("records keep the top 5 per scope and survive corrupt or blocked storage", () => {
  const storage = memory();
  for (let index = 0; index < 7; index++)
    writeRecord(storage, ` Rider ${index} `, {
      score: index * 100,
      distance: 80,
    });
  assert.equal(readRecords(storage).length, 5);
  assert.equal(readRecords(storage)[0].name, "Rider 6");
  writeRecord(storage, "B", { score: 500 }, "daily:2026-09-06");
  assert.equal(readRecords(storage, "daily:2026-09-06")[0].name, "B");
  assert.equal(
    writeRecord(storage, "   ", { score: 1 }, "empty")[0].name,
    "Skater",
  );
  storage.setItem(`${RECORDS_KEY}:endless`, "invalid json");
  assert.deepEqual(readRecords(storage), []);
  assert.throws(
    () =>
      writeRecord(
        {
          getItem: () => null,
          setItem: () => {
            throw new Error("Blocked");
          },
        },
        "R",
        { score: 100 },
      ),
    /Blocked/,
  );
});
