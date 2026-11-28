// What a run did, counted for the missions (spec 12). The counters read the events a Run sends
// (sim/run.mjs, sim/run-events.mjs, sim/props.mjs) and three values of its state (distance, score,
// flow stage); they never write to the run and change no rule. Pure: every function returns a new
// object.
const FLIPS = Object.freeze([
  "kickflip",
  "doublekickflip",
  "triplekickflip",
  "heelflip",
  "doubleheelflip",
  "tripleheelflip",
  "shuvit",
  "shuvit360",
  "shuvit540",
  "backflip",
  "doublebackflip",
]);
const GRABS = Object.freeze([
  "indygrab",
  "nosegrab",
  "melongrab",
  "superman",
  "christair",
  "rocketair",
]);
const SPINS = Object.freeze(["spin900", "spin1080", "mctwist", "rodeo900"]);
const FLIP_SPINS = Object.freeze([
  "varial",
  "flip360",
  "varialheelflip",
  "hardflip",
  "triplevarial",
]);
// Text keys of composed names (sim/trick-names.mjs) and the parts they are made of.
const FAMILIES_BY_KEY = Object.freeze({
  spin: ["spins"],
  spinFlip: ["flips", "spins"],
  grabSpin: ["grabs", "spins"],
});
const PLAIN_GRIND = "fiftyfifty";
const LANDED = Object.freeze(["perfect", "clean", "sketchy"]);

export const newCounters = () =>
  Object.freeze({
    jumps: 0,
    tricks: 0,
    flips: 0,
    spins: 0,
    grabs: 0,
    // Tricks made of two parts in one jump (flip and spin, grab and spin).
    mixed: 0,
    perfect: 0,
    switches: 0,
    specials: 0,
    specialModes: 0,
    grinds: 0,
    styledGrinds: 0,
    upperGrinds: 0,
    banks: 0,
    bestBank: 0,
    bestLinks: 0,
    beats: 0,
    cassettes: 0,
    gaps: 0,
    // Number of the stage the rider is in (1 at the start), and the highest flow stage reached.
    stage: 1,
    flowPeak: 0,
    distance: 0,
    score: 0,
  });

// Counters a trick of a landing adds to: flips, spins, grabs (a varial is a flip and a spin).
export function trickFamilies(trick) {
  const composed = FAMILIES_BY_KEY[trick.key];
  if (composed) return composed;
  if (FLIP_SPINS.includes(trick.id)) return ["flips", "spins"];
  if (FLIPS.includes(trick.id)) return ["flips"];
  if (GRABS.includes(trick.id)) return ["grabs"];
  if (SPINS.includes(trick.id)) return ["spins"];
  return [];
}

const add = (counters, changes) =>
  Object.freeze({
    ...counters,
    ...Object.fromEntries(
      Object.entries(changes).map(([name, amount]) => [
        name,
        counters[name] + amount,
      ]),
    ),
  });

// A landing counts its tricks unless it was a bail; specials need a caught landing (as the old
// board challenge did: sim/run-events.mjs countLanding).
function countLanding(counters, landing) {
  if (!landing || !LANDED.includes(landing.quality)) return counters;
  const caught = landing.quality !== "sketchy";
  const parts = landing.tricks.map(trickFamilies);
  const families = parts.flat();
  const count = (name) => families.filter((family) => family === name).length;
  return add(counters, {
    tricks: landing.tricks.length,
    flips: count("flips"),
    spins: count("spins"),
    grabs: count("grabs"),
    mixed: parts.filter((own) => own.length > 1).length,
    perfect: landing.quality === "perfect" ? 1 : 0,
    switches: landing.switched ? 1 : 0,
    specials: caught
      ? landing.tricks.filter((trick) => trick.special).length
      : 0,
  });
}

const COUNTED = Object.freeze({
  jump: (counters) => add(counters, { jumps: 1 }),
  land: (counters, event) => countLanding(counters, event.landing),
  grind: (counters, event) =>
    add(counters, {
      grinds: 1,
      styledGrinds: event.grind === PLAIN_GRIND ? 0 : 1,
      upperGrinds: event.upper ? 1 : 0,
    }),
  bank: (counters, event) =>
    Object.freeze({
      ...counters,
      banks: counters.banks + 1,
      bestBank: Math.max(counters.bestBank, event.points),
      bestLinks: Math.max(counters.bestLinks, event.links),
    }),
  stage: (counters, event) =>
    Object.freeze({
      ...counters,
      stage: Math.max(counters.stage, event.stage),
    }),
  special: (counters, event) =>
    event.active ? add(counters, { specialModes: 1 }) : counters,
  beat: (counters) => add(counters, { beats: 1 }),
  cassette: (counters) => add(counters, { cassettes: 1 }),
  gap: (counters) => add(counters, { gaps: 1 }),
});

// The counters after one run event; unknown events change nothing.
export function countEvent(counters, event) {
  const counted = COUNTED[event?.type];
  return counted ? counted(counters, event) : counters;
}

// The counters after a look at the run: { distance, score, flowStage }.
export function countSample(counters, sample) {
  const distance = Math.max(counters.distance, Math.floor(sample.distance));
  const score = Math.max(counters.score, Math.floor(sample.score));
  const flowPeak = Math.max(counters.flowPeak, sample.flowStage);
  const same =
    distance === counters.distance &&
    score === counters.score &&
    flowPeak === counters.flowPeak;
  return same
    ? counters
    : Object.freeze({ ...counters, distance, score, flowPeak });
}
