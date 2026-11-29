// Stored missions and unlocks (meta/mission-store.mjs, meta/unlocks.mjs): what a sponsor level
// unlocks, what the player may choose, and the one-time takeover of the board colours earned with
// the old board challenges.
import assert from "node:assert/strict";
import test from "node:test";

import { UNLOCKS } from "../i18n/missions.de.mjs";
import { MISSION_SETS, TOP_LEVEL } from "../meta/mission-sets.mjs";
import {
  CHALLENGE_KEYS,
  MISSIONS_KEY,
  readMissionState,
  saveMissionState,
} from "../meta/mission-store.mjs";
import { newProgress } from "../meta/missions.mjs";
import {
  DECKS,
  START_WORLDS,
  TRAILS,
  choose,
  entryOf,
  ownedIds,
} from "../meta/unlocks.mjs";

const [CHALLENGES_V5, CHALLENGES_V4] = CHALLENGE_KEYS;

const memory = (entries = {}) => {
  const map = new Map(Object.entries(entries));
  return {
    map,
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, value),
  };
};
const stored = (data) => memory({ [MISSIONS_KEY]: JSON.stringify(data) });

test("missions are stored under their own ride-v5 key", () => {
  assert.equal(MISSIONS_KEY, "jungle-ride:ride-v5:missions");
});

test("a new browser starts at sponsor level 0 with the original board", () => {
  const state = readMissionState(memory());
  assert.deepEqual(state.progress, newProgress());
  assert.deepEqual(state.choices, {
    deck: "default",
    trail: "deck",
    world: "jungle",
    legacy: [],
  });
});

test("board colours unlocked with the old challenges stay unlocked", () => {
  const storage = memory({
    [CHALLENGES_V5]: JSON.stringify({
      unlocked: ["rails", "risky"],
      selected: "risky",
    }),
  });
  const { choices, progress } = readMissionState(storage);
  assert.deepEqual(choices.legacy, ["rails", "risky"]);
  assert.deepEqual(ownedIds("deck", progress.level, choices.legacy), [
    "default",
    "rails",
    "risky",
  ]);
});

test("the board chosen before the missions stays chosen", () => {
  const storage = memory({
    [CHALLENGES_V5]: JSON.stringify({
      unlocked: ["rails", "risky"],
      selected: "risky",
    }),
  });
  assert.equal(readMissionState(storage).choices.deck, "risky");
});

test("colours from side-jungle-v4 are taken over when ride-v5 never stored any", () => {
  const storage = memory({
    [CHALLENGES_V4]: JSON.stringify({
      unlocked: ["perfect"],
      selected: "perfect",
    }),
  });
  const { choices } = readMissionState(storage);
  assert.deepEqual(choices.legacy, ["perfect"]);
  assert.equal(choices.deck, "perfect");
});

test("the ride-v5 challenges count before those of side-jungle-v4", () => {
  const storage = memory({
    [CHALLENGES_V5]: JSON.stringify({ unlocked: [], selected: "default" }),
    [CHALLENGES_V4]: JSON.stringify({ unlocked: ["rails"], selected: "rails" }),
  });
  assert.deepEqual(readMissionState(storage).choices.legacy, []);
});

test("the takeover leaves the old data untouched", () => {
  const old = JSON.stringify({ unlocked: ["rails"], selected: "rails" });
  const storage = memory({ [CHALLENGES_V5]: old });
  saveMissionState(storage, readMissionState(storage));
  assert.equal(storage.getItem(CHALLENGES_V5), old);
});

test("the takeover happens once: later changes to the old data are ignored", () => {
  const storage = memory({
    [CHALLENGES_V5]: JSON.stringify({ unlocked: ["rails"], selected: "rails" }),
  });
  saveMissionState(storage, readMissionState(storage));
  storage.setItem(
    CHALLENGES_V5,
    JSON.stringify({
      unlocked: ["rails", "perfect", "risky"],
      selected: "risky",
    }),
  );
  const { choices } = readMissionState(storage);
  assert.deepEqual(choices.legacy, ["rails"]);
  assert.equal(choices.deck, "rails");
});

test("taken-over colours survive saving and reading again", () => {
  const storage = memory({
    [CHALLENGES_V5]: JSON.stringify({ unlocked: ["risky"], selected: "risky" }),
  });
  saveMissionState(storage, readMissionState(storage));
  const { choices } = readMissionState(storage);
  assert.deepEqual(choices.legacy, ["risky"]);
  assert.equal(choices.deck, "risky");
});

test("made-up or broken old challenge data unlocks nothing", () => {
  const broken = [
    "invalid json",
    JSON.stringify({ unlocked: ["made-up", "pearl"], selected: "pearl" }),
    JSON.stringify({ unlocked: "rails", selected: 7 }),
    "null",
  ];
  for (const text of broken) {
    const { choices } = readMissionState(memory({ [CHALLENGES_V5]: text }));
    assert.deepEqual(choices.legacy, [], text);
    assert.equal(choices.deck, "default", text);
  }
});

test("a finished set unlocks its reward and nothing of later sets", () => {
  assert.deepEqual(ownedIds("deck", 0), ["default"]);
  assert.deepEqual(ownedIds("deck", 1), ["default", "moss"]);
  assert.deepEqual(ownedIds("trail", 1), ["deck"]);
  assert.deepEqual(ownedIds("trail", 2), ["deck", "ember"]);
  assert.deepEqual(ownedIds("world", 6), ["jungle"]);
  assert.deepEqual(ownedIds("world", 7), ["jungle", "city"]);
});

test("at sponsor level 15 every board, trail and start world is unlocked", () => {
  assert.equal(ownedIds("deck", TOP_LEVEL).length, DECKS.length);
  assert.equal(ownedIds("trail", TOP_LEVEL).length, TRAILS.length);
  assert.equal(ownedIds("world", TOP_LEVEL).length, START_WORLDS.length);
});

test("every reward exists, is given once and has a name", () => {
  const rewards = MISSION_SETS.map(
    (set) => `${set.reward.kind}:${set.reward.id}`,
  );
  assert.equal(new Set(rewards).size, rewards.length);
  const names = {
    deck: UNLOCKS.decks,
    trail: UNLOCKS.trails,
    world: UNLOCKS.worlds,
  };
  for (const { reward } of MISSION_SETS) {
    assert.equal(entryOf(reward.kind, reward.id).id, reward.id);
    assert.equal(typeof names[reward.kind][reward.id], "string", reward.id);
  }
});

test("the player can choose what is unlocked", () => {
  const { choices } = readMissionState(memory());
  assert.equal(choose(choices, "deck", "moss", 1).deck, "moss");
  assert.equal(choose(choices, "trail", "ember", 2).trail, "ember");
  assert.equal(choose(choices, "world", "city", 7).world, "city");
});

test("a locked board, trail or world cannot be chosen", () => {
  const { choices } = readMissionState(memory());
  assert.equal(choose(choices, "deck", "moss", 0), choices);
  assert.equal(choose(choices, "world", "city", 6), choices);
  assert.equal(choose(choices, "deck", "made-up", 15), choices);
});

test("stored choices the player does not own fall back to the first entry", () => {
  const state = readMissionState(
    stored({
      version: 1,
      progress: { level: 1, done: [], totals: {} },
      choices: { deck: "pearl", trail: "ghost", world: "city", legacy: ["x"] },
    }),
  );
  assert.deepEqual(state.choices, {
    deck: "default",
    trail: "deck",
    world: "jungle",
    legacy: [],
  });
});

test("progress and choices come back as they were saved", () => {
  const storage = memory();
  const state = {
    progress: { level: 2, done: ["s03-perfect"], totals: { "s03-banks": 2 } },
    choices: { deck: "moss", trail: "ember", world: "jungle", legacy: [] },
  };
  assert.equal(saveMissionState(storage, state), true);
  assert.deepEqual(readMissionState(storage), state);
});

test("broken stored missions give a fresh start instead of an error", () => {
  for (const text of ["invalid json", "null", "[]", '{"version":99}', "7"]) {
    const state = readMissionState(memory({ [MISSIONS_KEY]: text }));
    assert.deepEqual(state.progress, newProgress(), text);
    assert.equal(state.choices.deck, "default", text);
  }
});

test("blocked storage gives a fresh start and saving reports the failure", () => {
  const blocked = {
    getItem() {
      throw new Error("blocked");
    },
    setItem() {
      throw new Error("blocked");
    },
  };
  assert.deepEqual(readMissionState(blocked).progress, newProgress());
  assert.equal(saveMissionState(blocked, readMissionState(blocked)), false);
});

test("the start world of the Dunes is not offered", () => {
  assert.deepEqual(
    START_WORLDS.map((world) => world.id),
    ["jungle", "city"],
  );
});
