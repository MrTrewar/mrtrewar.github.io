// ride-v5 storage keys and records. Replaces the storage tests of wild-lines.test.mjs and
// simulation.test.mjs. The daily course moved to daily.test.mjs, the ghost (an input log since
// phase 7) to ghost.test.mjs, and the board colours taken over from the old challenges to
// mission-store.test.mjs (progress.mjs is gone since the missions replaced the challenges).
import assert from "node:assert/strict";
import test from "node:test";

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

test("ride-v5 has its own records key", () => {
  assert.equal(RULESET, "ride-v5");
  assert.equal(RECORDS_KEY, "jungle-ride-3d-ride-v5");
});

test("records of side-jungle-v4 are not mixed into ride-v5 and stay where they are", () => {
  const storage = memory();
  const old = JSON.stringify([{ name: "OLD", score: 9000 }]);
  storage.setItem("jungle-ride-3d-side-jungle-v4:endless", old);
  assert.deepEqual(readRecords(storage), []);
  assert.equal(storage.getItem("jungle-ride-3d-side-jungle-v4:endless"), old);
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
