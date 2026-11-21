// The clip state machine of rider v2: which clip a simulation state shows, the 12-step clock and
// squash/stretch around the board contact.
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
  entities: [],
  ...extra,
});

test("the intro and an empty run show the rolling clip", () => {
  assert.equal(chooseClip(null, "intro"), "roll");
  assert.equal(chooseClip(rolling(), "intro"), "roll");
});

test("steering ahead pushes, steering back brakes, neutral rolls", () => {
  assert.equal(chooseClip(rolling({ axis: 1 }), "playing"), "push");
  assert.equal(chooseClip(rolling({ axis: -1 }), "playing"), "brake");
  assert.equal(chooseClip(rolling({ axis: 0.1 }), "playing"), "roll");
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

test("a landing that came up short shows the bail", () => {
  const short = rolling({ landingTime: 0.2, landingQuality: "ZU KURZ" });
  assert.equal(chooseClip(short, "playing"), "bail");
});

test("crashing shows the bail", () => {
  assert.equal(chooseClip(rolling(), "crashing"), "bail");
});

test("the grind pose follows the steering on a normal rail", () => {
  const rail = { rail: 3, entities: [{ id: 3, route: "low" }] };
  assert.equal(chooseClip(rolling(rail), "playing"), "grind-fifty");
  assert.equal(
    chooseClip(rolling({ ...rail, axis: 1 }), "playing"),
    "grind-nose",
  );
  assert.equal(
    chooseClip(rolling({ ...rail, axis: -1 }), "playing"),
    "grind-five-o",
  );
});

test("a wild-line rail is ridden as a boardslide", () => {
  const rail = { rail: 3, entities: [{ id: 3, route: "wild" }], axis: 1 };
  assert.equal(chooseClip(rolling(rail), "playing"), "grind-board");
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
