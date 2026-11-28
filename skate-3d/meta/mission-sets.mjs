// The mission sets of spec 12 as plain data: 15 sets of three missions in a fixed order. The
// first mission of a set asks for a new mechanic once, the other two for things that happen
// anyway while riding. A finished set raises the sponsor level and unlocks its reward
// (meta/unlocks.mjs). Texts: i18n/missions.de.mjs, by mission id.
//
// counter: a field of meta/mission-counters.mjs. span "run": reached within one run; "total":
// summed over the runs while the set is active. Counters that keep a best value (stage, score,
// bestBank, bestLinks, flowPeak) only make sense within one run.
const inRun = (id, counter, target) =>
  Object.freeze({ id, counter, target, span: "run" });
const overall = (id, counter, target) =>
  Object.freeze({ id, counter, target, span: "total" });
const reward = (kind, id) => Object.freeze({ kind, id });
const set = (id, prize, missions) =>
  Object.freeze({ id, reward: prize, missions: Object.freeze(missions) });

export const SET_SIZE = 3;

export const MISSION_SETS = Object.freeze([
  set("flip", reward("deck", "moss"), [
    inRun("s01-flip", "flips", 1),
    overall("s01-jumps", "jumps", 10),
    inRun("s01-distance", "distance", 200),
  ]),
  set("grind", reward("trail", "ember"), [
    inRun("s02-grind", "grinds", 1),
    overall("s02-beats", "beats", 15),
    overall("s02-tricks", "tricks", 5),
  ]),
  set("perfect", reward("deck", "steel"), [
    inRun("s03-perfect", "perfect", 1),
    overall("s03-distance", "distance", 1000),
    overall("s03-banks", "banks", 3),
  ]),
  set("grab", reward("trail", "ice"), [
    inRun("s04-grab", "grabs", 1),
    inRun("s04-stage", "stage", 2),
    overall("s04-beats", "beats", 40),
  ]),
  // "5 perfekte Landungen" was the board challenge for ABENDROT (id perfect).
  set("combo", reward("deck", "perfect"), [
    inRun("s05-links", "bestLinks", 3),
    overall("s05-perfect", "perfect", 5),
    overall("s05-tricks", "tricks", 15),
  ]),
  // "3 Rails" was the board challenge for FLUSS (id rails).
  set("spin", reward("deck", "rails"), [
    inRun("s06-spin", "spins", 1),
    overall("s06-grinds", "grinds", 3),
    inRun("s06-score", "score", 3000),
  ]),
  set("fire", reward("world", "city"), [
    inRun("s07-fire", "flowPeak", 2),
    overall("s07-distance", "distance", 3000),
    overall("s07-flips", "flips", 10),
  ]),
  set("switch", reward("trail", "gold"), [
    inRun("s08-switch", "switches", 1),
    overall("s08-banks", "banks", 10),
    overall("s08-beats", "beats", 80),
  ]),
  set("cassette", reward("deck", "night"), [
    inRun("s09-cassette", "cassettes", 1),
    inRun("s09-distance", "distance", 800),
    overall("s09-grabs", "grabs", 5),
  ]),
  set("mixed", reward("trail", "neon"), [
    inRun("s10-mixed", "mixed", 1),
    overall("s10-perfect", "perfect", 15),
    inRun("s10-score", "score", 6000),
  ]),
  set("special", reward("deck", "lava"), [
    inRun("s11-special", "specialModes", 1),
    overall("s11-tricks", "tricks", 40),
    overall("s11-cassettes", "cassettes", 3),
  ]),
  // "3 Specials landen" was the board challenge for BLÜTE (id risky).
  set("specials", reward("deck", "risky"), [
    overall("s12-specials", "specials", 3),
    overall("s12-distance", "distance", 6000),
    inRun("s12-bank", "bestBank", 1500),
  ]),
  set("grind-styles", reward("trail", "ghost"), [
    inRun("s13-styled", "styledGrinds", 1),
    overall("s13-grinds", "grinds", 6),
    overall("s13-spins", "spins", 10),
  ]),
  set("gap", reward("deck", "sun"), [
    inRun("s14-gap", "gaps", 1),
    inRun("s14-stage", "stage", 3),
    inRun("s14-links", "bestLinks", 5),
  ]),
  set("remix", reward("deck", "pearl"), [
    inRun("s15-remix", "stage", 4),
    inRun("s15-score", "score", 12000),
    overall("s15-perfect", "perfect", 40),
  ]),
]);

export const TOP_LEVEL = MISSION_SETS.length;
