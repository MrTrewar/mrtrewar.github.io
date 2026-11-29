// Daily ghost (meta/ghost-store.mjs, meta/ghost-replay.mjs): the best attempt is stored as an
// input log and played back by a second simulation. Stored data is checked on every read, and a
// ghost riding along never changes the player's run.
import assert from "node:assert/strict";
import test from "node:test";

import { dailyCourse } from "../meta/daily.mjs";
import { GhostReplay } from "../meta/ghost-replay.mjs";
import {
  GHOST_KEY,
  GHOST_LIMITS,
  readGhost,
  saveGhost,
} from "../meta/ghost-store.mjs";
import {
  ACTIONS,
  COURSE_REVISION,
  FIXED_STEP,
  RULESET,
} from "../sim/constants.mjs";
import { stateDigest } from "../sim/replay.mjs";
import { Run } from "../sim/run.mjs";
import { drive } from "./course-driver.mjs";
import { recordBotRun } from "./replay-bot.mjs";

const DAILY = dailyCourse(new Date("2026-11-28T09:00:00Z"));
const TOMORROW = dailyCourse(new Date("2026-11-29T09:00:00Z"));

const memory = () => {
  const map = new Map();
  return {
    map,
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, value),
  };
};

// A bot attempt on the daily course, as the game books it at the fall.
function attempt(ticks = 60 * 40) {
  const { run, log } = recordBotRun(DAILY.seed, ticks);
  return {
    run,
    data: { score: run.score, distance: run.distance, ticks: run.ticks, log },
  };
}

const stored = (storage) => JSON.parse(storage.getItem(GHOST_KEY));
const tamper = (storage, change) =>
  storage.setItem(GHOST_KEY, JSON.stringify(change(stored(storage))));

function storageWithGhost() {
  const storage = memory();
  saveGhost(storage, DAILY, attempt().data);
  return storage;
}

test("the ghost is stored under the key of the rules and the course revision", () => {
  assert.equal(GHOST_KEY, "jungle-ride:ride-v5:gap-rule-2:ghost");
  assert.equal(GHOST_KEY, `jungle-ride:${RULESET}:${COURSE_REVISION}:ghost`);
});

test("a stored attempt comes back with its log", () => {
  const storage = memory();
  const { data } = attempt();
  assert.equal(saveGhost(storage, DAILY, data), true);
  const ghost = readGhost(storage, DAILY);
  assert.equal(ghost.score, data.score);
  assert.equal(ghost.ticks, data.ticks);
  assert.deepEqual(ghost.log, data.log);
});

test("only a better attempt replaces the ghost of the day", () => {
  const storage = memory();
  const { data } = attempt();
  saveGhost(storage, DAILY, data);
  assert.equal(saveGhost(storage, DAILY, { ...data }), false);
  assert.equal(
    saveGhost(storage, DAILY, { ...data, score: data.score - 1 }),
    false,
  );
  assert.equal(
    saveGhost(storage, DAILY, { ...data, score: data.score + 1 }),
    true,
  );
  assert.equal(readGhost(storage, DAILY).score, data.score + 1);
});

test("the ghost of yesterday is not shown on the course of today", () => {
  const storage = storageWithGhost();
  assert.equal(readGhost(storage, TOMORROW), null);
});

test("the first attempt of a new day replaces the ghost of yesterday", () => {
  const storage = storageWithGhost();
  const { run, log } = recordBotRun(TOMORROW.seed, 600);
  const saved = saveGhost(storage, TOMORROW, {
    score: run.score,
    distance: run.distance,
    ticks: run.ticks,
    log,
  });
  assert.equal(saved, true);
  assert.equal(readGhost(storage, TOMORROW).day, TOMORROW.day);
});

test("a ghost of other rules or another course revision is dropped", () => {
  for (const change of [{ rules: "ride-v4" }, { course: "gap-rule-1" }]) {
    const storage = storageWithGhost();
    tamper(storage, (ghost) => ({ ...ghost, ...change }));
    assert.equal(readGhost(storage, DAILY), null, JSON.stringify(change));
  }
});

test("the old ghost of position samples is dropped", () => {
  const storage = memory();
  storage.setItem(
    GHOST_KEY,
    JSON.stringify({
      day: DAILY.day,
      score: 100,
      frames: [
        [0, 0, 0, 0],
        [1, 9, 0, 1],
      ],
    }),
  );
  assert.equal(readGhost(storage, DAILY), null);
});

test("a ghost with a foreign seed is dropped", () => {
  const storage = storageWithGhost();
  tamper(storage, (ghost) => ({ ...ghost, seed: ghost.seed + 1 }));
  assert.equal(readGhost(storage, DAILY), null);
});

test("broken shapes are dropped instead of played", () => {
  const broken = [
    "invalid json",
    "null",
    "[]",
    '"text"',
    JSON.stringify({ version: 2 }),
  ];
  for (const text of broken) {
    const storage = memory();
    storage.setItem(GHOST_KEY, text);
    assert.equal(readGhost(storage, DAILY), null, text);
  }
});

test("values outside the limits are dropped", () => {
  const changes = [
    { score: -1 },
    { score: 1.5 },
    { score: GHOST_LIMITS.score + 1 },
    { ticks: 0 },
    { ticks: GHOST_LIMITS.ticks + 1 },
    { ticks: "600" },
    { distance: -4 },
    { distance: null },
    { day: "2026-13-40" },
  ];
  for (const change of changes) {
    const storage = storageWithGhost();
    tamper(storage, (ghost) => ({ ...ghost, ...change }));
    assert.equal(readGhost(storage, DAILY), null, JSON.stringify(change));
  }
});

test("a log with unknown actions, wrong order or code in it is dropped", () => {
  const logs = [
    [[0, 9, 1]],
    [
      [5, 0, 1],
      [4, 0, 0],
    ],
    [[0, 0, 2]],
    [[0, "jump", 1]],
    [["alert(1)", 0, 1]],
    [{ tick: 0 }],
    "run.die()",
  ];
  for (const log of logs) {
    const storage = storageWithGhost();
    tamper(storage, (ghost) => ({ ...ghost, log }));
    assert.equal(readGhost(storage, DAILY), null, JSON.stringify(log));
  }
});

test("a log longer than the recorder writes or running past its end is dropped", () => {
  const storage = storageWithGhost();
  const long = Array.from({ length: GHOST_LIMITS.entries + 1 }, () => [
    1, 0, 1,
  ]);
  tamper(storage, (ghost) => ({ ...ghost, log: long }));
  assert.equal(readGhost(storage, DAILY), null);
  const late = storageWithGhost();
  tamper(late, (ghost) => ({ ...ghost, log: [[ghost.ticks + 1, 2, 1]] }));
  assert.equal(readGhost(late, DAILY), null);
});

test("blocked storage gives no ghost and no error", () => {
  const blocked = {
    getItem() {
      throw new Error("blocked");
    },
  };
  assert.equal(readGhost(blocked, DAILY), null);
});

test("an invalid attempt is not stored", () => {
  const storage = memory();
  const { data } = attempt();
  assert.equal(saveGhost(storage, DAILY, { ...data, log: [[0, 9, 1]] }), false);
  assert.equal(storage.getItem(GHOST_KEY), null);
});

test("the ghost replays the recorded run tick for tick, tricks included", () => {
  const storage = memory();
  const { run, data } = attempt(60 * 60);
  saveGhost(storage, DAILY, data);
  const replay = new GhostReplay(readGhost(storage, DAILY));
  replay.follow(run.ticks);
  assert.deepEqual(stateDigest(replay.run), stateDigest(run));
  assert.ok(run.stats.lands > 0, "the recorded run landed tricks");
  assert.equal(replay.finished, true);
});

test("the ghost is at the same place as the recorded run at every tick on the way", () => {
  const { data } = attempt(60 * 30);
  const replay = new GhostReplay({ ...data, seed: DAILY.seed });
  // The same log on a second run by hand, one tick at a time, next to the ghost.
  const live = new Run(DAILY.seed);
  const due = (tick) => data.log.filter((entry) => entry[0] === tick);
  for (let tick = 1; tick <= data.ticks; tick++) {
    for (const [, code, down] of due(live.ticks))
      live.setAction(ACTIONS[code], down === 1);
    live.tick(FIXED_STEP);
    replay.follow(tick);
    assert.equal(replay.run.distance, live.distance, `tick ${tick}`);
    assert.equal(replay.run.y, live.y, `tick ${tick}`);
  }
});

test("the ghost stops at the end of its run, however long the player rides", () => {
  const { run, data } = attempt(600);
  const replay = new GhostReplay({ ...data, seed: DAILY.seed });
  replay.follow(run.ticks + 5000);
  assert.equal(replay.run.ticks, run.ticks);
});

// The player's run with and without a ghost beside it: every event and the state every half second.
function rideDaily(withGhost) {
  const { data } = attempt(60 * 50);
  const ghost = withGhost
    ? new GhostReplay({ ...data, seed: DAILY.seed })
    : null;
  const events = [];
  const digests = [];
  const run = new Run(DAILY.seed, (event) => events.push(event));
  for (let tick = 0; tick < 60 * 45 && !run.dead; tick++) {
    // Another line than the ghost's: the course bot with a flip in every flight.
    const driven = drive(run, false);
    run.setAction("jump", run.support !== null && driven.jump);
    run.setAction("push", driven.axis > 0);
    run.setAction("brake", driven.axis < 0);
    run.setAction("flip", run.support === null && run.air?.time < 0.3);
    run.tick(FIXED_STEP);
    ghost?.follow(run.ticks);
    if (tick % 30 === 0) digests.push(stateDigest(run));
  }
  return { events, digests, end: stateDigest(run), entities: run.entities };
}

test("a run with a ghost beside it is bit for bit the run without one", () => {
  const alone = rideDaily(false);
  const shadowed = rideDaily(true);
  assert.deepEqual(shadowed.end, alone.end);
  assert.deepEqual(shadowed.digests, alone.digests);
  assert.deepEqual(shadowed.events, alone.events);
  assert.deepEqual(shadowed.entities, alone.entities);
  assert.ok(alone.events.length > 40, "the compared run is a real ride");
  assert.ok(alone.end.ticks > 600);
});
