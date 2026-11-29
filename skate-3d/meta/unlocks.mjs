// What the sponsor levels unlock (spec 12): board colours, wheel trails and a start world, and
// which of them the player has chosen. Everything is looks or the place a free run starts in;
// every board rides the same. Names: i18n/missions.de.mjs.
//
// The three colours of the old board challenges keep their ids (rails, perfect, risky): colours
// unlocked before the missions existed stay unlocked (`legacy`, taken over once by
// meta/mission-store.mjs), whatever the sponsor level.
import { MISSION_SETS } from "./mission-sets.mjs";

const item = (id, color) => Object.freeze({ id, color });

export const DECKS = Object.freeze([
  item("default", "#f88b22"),
  item("moss", "#a9dd6b"),
  item("steel", "#9db4c8"),
  item("perfect", "#ffca82"),
  item("rails", "#a1f3e2"),
  item("night", "#7d7bff"),
  item("lava", "#ff5a3c"),
  item("risky", "#f29fb0"),
  item("sun", "#ffe14d"),
  item("pearl", "#f4f0ff"),
]);
// "deck": the trail follows the board colour (the look before the missions).
export const TRAILS = Object.freeze([
  item("deck", null),
  item("ember", "#ff6a3d"),
  item("ice", "#bfefff"),
  item("gold", "#ffd76a"),
  item("neon", "#ff5fd2"),
  item("ghost", "#f3ecd2"),
]);
// Start world of a free run; `shift` is the world shift of the Run (sim/run.mjs). The Dunes are
// not offered: with shift 2 the course checker misses a stage gate in 7 of 200 seeds.
export const START_WORLDS = Object.freeze([
  Object.freeze({ id: "jungle", shift: 0 }),
  Object.freeze({ id: "city", shift: 1 }),
]);
export const LEGACY_DECKS = Object.freeze(["rails", "perfect", "risky"]);

const CATALOGUE = Object.freeze({
  deck: DECKS,
  trail: TRAILS,
  world: START_WORLDS,
});
const FIRST = Object.freeze({
  deck: "default",
  trail: "deck",
  world: "jungle",
});
export const KINDS = Object.freeze(Object.keys(CATALOGUE));

export const newChoices = () =>
  Object.freeze({ ...FIRST, legacy: Object.freeze([]) });

// Ids of one kind the player owns: the first one, the rewards of the finished sets and, for
// decks, the colours earned before the missions.
export function ownedIds(kind, level, legacy = []) {
  const earned = MISSION_SETS.slice(0, level)
    .map((set) => set.reward)
    .filter((reward) => reward.kind === kind)
    .map((reward) => reward.id);
  const kept = kind === "deck" ? legacy : [];
  return CATALOGUE[kind]
    .map((entry) => entry.id)
    .filter(
      (id) => id === FIRST[kind] || earned.includes(id) || kept.includes(id),
    );
}

// Sponsor level an entry comes with; 0 for the first entry of a kind.
export const levelOf = (kind, id) =>
  MISSION_SETS.findIndex(
    ({ reward }) => reward.kind === kind && reward.id === id,
  ) + 1;

export const entryOf = (kind, id) =>
  CATALOGUE[kind].find((entry) => entry.id === id) ?? CATALOGUE[kind][0];

// The choices with `id` chosen for `kind`; unchanged when the player does not own it.
export function choose(choices, kind, id, level) {
  if (!ownedIds(kind, level, choices.legacy).includes(id)) return choices;
  return Object.freeze({ ...choices, [kind]: id });
}

// Stored choices as they may be used: unknown legacy ids are left out, a choice the player does
// not own falls back to the first entry of its kind.
export function checkChoices(data, level) {
  const source = data && typeof data === "object" ? data : {};
  const legacy = Array.isArray(source.legacy)
    ? LEGACY_DECKS.filter((id) => source.legacy.includes(id))
    : [];
  const pick = (kind) =>
    ownedIds(kind, level, legacy).includes(source[kind])
      ? source[kind]
      : FIRST[kind];
  return Object.freeze({
    deck: pick("deck"),
    trail: pick("trail"),
    world: pick("world"),
    legacy: Object.freeze(legacy),
  });
}

// Choices of a browser that played before the missions: its unlocked colours and its board.
export const choicesFromLegacy = (old) =>
  checkChoices({ legacy: old.unlocked, deck: old.selected }, 0);
