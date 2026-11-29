// Combination → name (spec 3.3, sim/trick-names.mjs) and its display text in i18n/tricks.de.mjs.
import assert from "node:assert/strict";
import test from "node:test";

import { STRINGS } from "../i18n/strings.de.mjs";
import { LEGACY_COMBINATIONS, trickName } from "../sim/trick-names.mjs";
import { trickPose } from "../trick-pose.mjs";
import { trickLabel } from "../ui/trick-label.mjs";

// The 19 labels of the old random pool (ride-v4 TRICKS and PRO_TRICKS without the "PRO " prefix).
const LEGACY_LABELS = Object.freeze({
  kickflip: "KICKFLIP",
  heelflip: "HEELFLIP",
  shuvit: "POP SHUVIT",
  frontside360: "FRONTSIDE 360",
  varial: "VARIAL KICKFLIP",
  doublekickflip: "DOUBLE KICKFLIP",
  backside360: "BACKSIDE 360",
  hardflip: "HARDFLIP",
  indygrab: "INDY GRAB",
  spin900: "900",
  spin1080: "1080",
  mctwist: "MCTWIST",
  backflip: "BACKFLIP",
  doublebackflip: "DOUBLE BACKFLIP",
  superman: "SUPERMAN",
  christair: "CHRIST AIR",
  rocketair: "ROCKET AIR",
  rodeo900: "RODEO 900",
  triplevarial: "TRIPLE VARIAL",
});

test("all 19 old names are reachable from a combination", () => {
  assert.equal(Object.keys(LEGACY_LABELS).length, 19);
  for (const [id, label] of Object.entries(LEGACY_LABELS)) {
    const [piece, special = false] = LEGACY_COMBINATIONS[id];
    const name = trickName(piece, special);
    assert.equal(name.id, id);
    assert.equal(trickLabel(name), label);
    assert.ok(
      Object.values(trickPose({ id, duration: 1 }, 0.5)).every(Number.isFinite),
    );
  }
});

test("names come from the parts as the spec lists them", () => {
  const flip = (count, variant = "kick") => ({ variant, count });
  const spin = (halves, side = "frontside", direction = 0) => ({
    side,
    direction,
    halves,
  });
  const label = (piece, special) => trickLabel(trickName(piece, special));
  assert.equal(label({ flip: flip(1) }), "KICKFLIP");
  assert.equal(label({ flip: flip(2) }), "DOUBLE KICKFLIP");
  assert.equal(label({ flip: flip(1), spin: spin(1) }), "VARIAL KICKFLIP");
  assert.equal(label({ flip: flip(1), spin: spin(2) }), "360 FLIP");
  assert.equal(label({ spin: spin(1) }), "FRONTSIDE 180");
  assert.equal(label({ spin: spin(4, "backside", -1) }), "BACKSIDE 720");
  assert.equal(label({ grab: { variant: "indy" }, spin: spin(2) }), "INDY 360");
  assert.equal(label({ grab: { variant: "nose" } }), "NOSEGRAB");
  assert.equal(label({ grab: { variant: "melon" } }), "MELON GRAB");
  assert.equal(
    label({ flip: flip(2, "heel"), spin: spin(1, "backside", -1) }),
    "BACKSIDE 180 DOUBLE HEELFLIP",
  );
});

test("variants and specials are tricks of their own", () => {
  const ids = [
    trickName({ flip: { variant: "kick", count: 1 } }).id,
    trickName({ flip: { variant: "heel", count: 1 } }).id,
    trickName({ flip: { variant: "heel", count: 1 } }, true).id,
    trickName({ grab: { variant: "indy", direction: 0 } }).id,
    trickName({ grab: { variant: "indy", direction: 0 } }, true).id,
  ];
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(
    trickName({ grab: { variant: "indy", direction: 0 } }, true).special,
    true,
  );
  assert.equal(
    trickName({ flip: { variant: "kick", count: 1 } }, true).special,
    undefined,
  );
});

test("every name key has a German text", () => {
  for (const [piece, special = false] of Object.values(LEGACY_COMBINATIONS)) {
    const { key } = trickName(piece, special);
    if (key !== "spin") assert.equal(typeof STRINGS.tricks.names[key], "string", key);
  }
  for (const quality of ["perfect", "clean", "sketchy", "bail"])
    assert.ok(STRINGS.tricks.landings[quality]);
});
