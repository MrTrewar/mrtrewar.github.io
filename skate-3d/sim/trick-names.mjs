// Combination → trick name (spec 3.3). The result is an id (also the key for the repetition
// discount and the pose) and a text key with parameters; the text lives in i18n/tricks.de.mjs.
// The 19 names of the old random pool are reachable and keep their ids from trick-pose.mjs.

const FLIP_IDS = Object.freeze({
  kick: ["kickflip", "doublekickflip", "triplekickflip"],
  heel: ["heelflip", "doubleheelflip", "tripleheelflip"],
  shuv: ["shuvit", "shuvit360", "shuvit540"],
});
const GRAB_IDS = Object.freeze({
  indy: "indygrab",
  nose: "nosegrab",
  melon: "melongrab",
});
// Exact table for flip plus spin; everything else is composed from the parts.
const FLIP_SPIN = Object.freeze({
  "kick:1:1": "varial",
  "kick:1:2": "flip360",
  "heel:1:1": "varialheelflip",
  "shuv:1:1": "hardflip",
});
const SPECIAL_GRABS = Object.freeze({
  "-1": "rocketair",
  0: "superman",
  1: "christair",
});
const SPECIAL_SPINS = Object.freeze({ "-1": "rodeo900", 1: "mctwist" });

const degreesOf = (spin) => spin.halves * 180;
const plain = (id) => ({ id, key: id, params: {} });

function flipName(flip) {
  const ids = FLIP_IDS[flip.variant];
  return plain(ids[Math.min(flip.count, ids.length) - 1]);
}

function spinName(spin) {
  const degrees = degreesOf(spin);
  return {
    id: `${spin.side}${degrees}`,
    key: "spin",
    params: { side: spin.side, degrees },
  };
}

function specialName(piece) {
  const { flip, spin, grab } = piece;
  if (flip?.count >= 3 && spin) return plain("triplevarial");
  if (grab) return plain(SPECIAL_GRABS[grab.direction ?? 0]);
  if (spin?.halves >= 3) {
    const byDirection = SPECIAL_SPINS[spin.direction];
    if (byDirection) return plain(byDirection);
    return plain(spin.halves >= 4 ? "spin1080" : "spin900");
  }
  if (flip?.variant === "heel" && !spin)
    return plain(flip.count >= 2 ? "doublebackflip" : "backflip");
  return null;
}

// piece: { family, flip?: {variant, count}, spin?: {side, direction, halves}, grab?: {variant, direction} }
export function trickName(piece, special = false) {
  const named = special ? specialName(piece) : null;
  if (named) return { ...named, special: true };
  const { flip, spin, grab } = piece;
  if (flip) {
    if (!spin) return flipName(flip);
    const exact = FLIP_SPIN[`${flip.variant}:${flip.count}:${spin.halves}`];
    if (exact) return plain(exact);
    const base = flipName(flip);
    return {
      id: `${spinName(spin).id}-${base.id}`,
      key: "spinFlip",
      params: { side: spin.side, degrees: degreesOf(spin), trick: base.id },
    };
  }
  if (grab) {
    const id = GRAB_IDS[grab.variant];
    if (!spin) return plain(id);
    return {
      id: `${id}${degreesOf(spin)}`,
      key: "grabSpin",
      params: { grab: grab.variant, degrees: degreesOf(spin) },
    };
  }
  return spinName(spin);
}

// Combinations that produce the 19 names of the old random pool (used by the tests and the help).
export const LEGACY_COMBINATIONS = Object.freeze({
  kickflip: [{ flip: { variant: "kick", count: 1 } }],
  heelflip: [{ flip: { variant: "heel", count: 1 } }],
  shuvit: [{ flip: { variant: "shuv", count: 1 } }],
  frontside360: [{ spin: { side: "frontside", direction: 0, halves: 2 } }],
  varial: [
    {
      flip: { variant: "kick", count: 1 },
      spin: { side: "frontside", direction: 0, halves: 1 },
    },
  ],
  doublekickflip: [{ flip: { variant: "kick", count: 2 } }],
  backside360: [{ spin: { side: "backside", direction: -1, halves: 2 } }],
  hardflip: [
    {
      flip: { variant: "shuv", count: 1 },
      spin: { side: "frontside", direction: 1, halves: 1 },
    },
  ],
  indygrab: [{ grab: { variant: "indy" } }],
  spin900: [{ spin: { side: "frontside", direction: 0, halves: 3 } }, true],
  spin1080: [{ spin: { side: "frontside", direction: 0, halves: 4 } }, true],
  mctwist: [{ spin: { side: "frontside", direction: 1, halves: 3 } }, true],
  backflip: [{ flip: { variant: "heel", count: 1 } }, true],
  doublebackflip: [{ flip: { variant: "heel", count: 2 } }, true],
  superman: [{ grab: { variant: "indy", direction: 0 } }, true],
  christair: [{ grab: { variant: "nose", direction: 1 } }, true],
  rocketair: [{ grab: { variant: "melon", direction: -1 } }, true],
  rodeo900: [{ spin: { side: "backside", direction: -1, halves: 3 } }, true],
  triplevarial: [
    {
      flip: { variant: "kick", count: 3 },
      spin: { side: "frontside", direction: 0, halves: 1 },
    },
    true,
  ],
});
