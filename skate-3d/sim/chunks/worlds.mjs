// World chunks (spec 4.1 and 4.2): the blocks of a world and its signature chunks, the high
// points of a cycle in that world. Neon (city) and dunes (egypt) are simulated here already; their
// drawing follows in part 2 of phase 5.
const chunk = (id, world, role, difficulty, inputs, pieces, extra = {}) =>
  Object.freeze({
    id,
    world,
    role,
    difficulty,
    minStage: 0,
    tags: [],
    inputs: Object.freeze(inputs),
    pieces: Object.freeze(pieces),
    ...extra,
  });

// A block piece reached over a push gap (its deck is the push target).
const pushed = (kind) => Object.freeze({ kind, push: true });

export const WORLD_CHUNKS = Object.freeze([
  // Jungle Ruins: mushrooms (spring) and crumbling plates.
  chunk("mushroom-grove", "jungle", "peak", 3, ["push", "brake"], [
    "push", "mushroom", "push", "brake", "rest",
  ], { tags: ["signature"] }),
  chunk("crumble-bridge", "jungle", "peak", 3, ["push"], [
    "push", "crumble", "crumble", "rest", "push", "rest",
  ], { tags: ["signature"] }),
  chunk("ruin-steps", "jungle", "build", 3, ["push"], [
    "push", "crumble", "mushroom", "push", "rest",
  ]),
  chunk("root-crumble", "jungle", "build", 2, ["push", "brake"], [
    pushed("block"), "crumble", "rest", "brake", "rest",
  ]),
  // Neon District: roofs of the elevated train.
  chunk("elevated-train", "city", "peak", 3, ["push"], [
    "push", pushed("mover"), "mover", "rail", "rest",
  ], { tags: ["signature"] }),
  chunk("cable-roof", "city", "build", 3, ["push"], [
    "kicker", "rail", "push", pushed("mover"), "rest",
  ]),
  chunk("roof-edge", "city", "build", 3, ["push", "brake"], [
    "push", pushed("mover"), "block", "brake", "rest",
  ]),
  // Pharaoh Dunes: slopes down (flow) and kickers.
  chunk("dune-wave", "egypt", "peak", 3, ["push"], [
    "slope", "push", pushed("kicker"), "rest",
  ], { tags: ["signature"] }),
  chunk("scarab-row", "egypt", "build", 3, ["push", "brake"], [
    pushed("block"), "slope", "brake", "rest",
  ]),
  chunk("pyramid-kick", "egypt", "build", 3, ["push", "brake"], [
    pushed("kicker"), "deck", "slope", "brake", "rest",
  ]),
]);
