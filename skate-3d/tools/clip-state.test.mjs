// The clip state machine of rider v2: which clip a simulation state shows, the 12-step clock and
// squash/stretch around the board contact. Since ride-v5 the clips follow the push/brake actions,
// the grind type of the run and the landing quality (the ride-v4 steering axis and "ZU KURZ" are gone).
import assert from "node:assert/strict";
import test from "node:test";

import {
  LANDING_SECONDS,
  STEP,
  chooseClip,
  quantize,
  squash,
} from "../rider/clip-state.mjs";

const rolling = (extra = {}) => ({
  support: 0,
  rail: null,
  didJump: false,
  jumpTime: 0,
  landingTime: 5,
  landingQuality: "",
  axis: 0,
  grind: null,
  held: {},
  entities: [],
  ...extra,
});

test("the intro and an empty run show the rolling clip", () => {
  assert.equal(chooseClip(null, "intro"), "roll");
  assert.equal(chooseClip(rolling(), "intro"), "roll");
});

test("pushing shows the push clip, braking the brake clip, neither rolls", () => {
  assert.equal(chooseClip(rolling({ axis: 1 }), "playing"), "push");
  assert.equal(chooseClip(rolling({ axis: -1 }), "playing"), "brake");
  assert.equal(chooseClip(rolling({ axis: 0 }), "playing"), "roll");
});

test("a jump starts with the take-off clip and then flies", () => {
  const air = { support: null, didJump: true };
  assert.equal(
    chooseClip(rolling({ ...air, jumpTime: 0.1 }), "playing"),
    "takeoff",
  );
  assert.equal(
    chooseClip(rolling({ ...air, jumpTime: 0.4 }), "playing"),
    "air",
  );
});

test("rolling off an edge without a jump flies straight away", () => {
  assert.equal(chooseClip(rolling({ support: null }), "playing"), "air");
});

test("a landing plays the landing clip for its length", () => {
  assert.equal(chooseClip(rolling({ landingTime: 0.1 }), "playing"), "land");
  assert.equal(
    chooseClip(rolling({ landingTime: LANDING_SECONDS + 0.01 }), "playing"),
    "roll",
  );
});

test("a bail landing shows the bail clip, a sketchy one crouches", () => {
  const bail = rolling({ landingTime: 0.2, landingQuality: "bail" });
  assert.equal(chooseClip(bail, "playing"), "bail");
  const sketchy = rolling({ landingTime: 0.4, landingQuality: "sketchy" });
  assert.equal(chooseClip(sketchy, "playing"), "crouch");
  assert.equal(
    chooseClip({ ...sketchy, landingTime: 0.8 }, "playing"),
    "roll",
  );
});

test("holding grab on the ground crouches for the next pop", () => {
  assert.equal(
    chooseClip(rolling({ held: { grab: true } }), "playing"),
    "crouch",
  );
});

test("crashing shows the bail", () => {
  assert.equal(chooseClip(rolling(), "crashing"), "bail");
});

test("the grind clip follows the grind type of the run", () => {
  const grind = (type) =>
    chooseClip(rolling({ rail: 3, grind: { type } }), "playing");
  assert.equal(grind("fiftyfifty"), "grind-fifty");
  assert.equal(grind("nosegrind"), "grind-nose");
  assert.equal(grind("fiveo"), "grind-five-o");
  assert.equal(grind("boardslide"), "grind-board");
});

test("times snap to the 12-step clock", () => {
  assert.equal(quantize(0.09), STEP);
  assert.equal(quantize(0.05), 0);
  assert.equal(quantize(1), 1);
});

test("the take-off stretches for two steps, then the figure is back to size", () => {
  const air = (jumpTime) => rolling({ support: null, didJump: true, jumpTime });
  assert.ok(squash(air(0), "playing") > 1);
  assert.ok(squash(air(STEP * 1.5), "playing") > 1);
  assert.equal(squash(air(STEP * 2.5), "playing"), 1);
});

test("the landing squashes for three steps and recovers towards full size", () => {
  const land = (landingTime) => squash(rolling({ landingTime }), "playing");
  assert.ok(land(0) < land(STEP * 1.5));
  assert.ok(land(STEP * 1.5) < land(STEP * 2.5));
  assert.equal(land(STEP * 3.5), 1);
});

test("squash stays off outside the running game", () => {
  assert.equal(squash(rolling({ landingTime: 0 }), "intro"), 1);
});
