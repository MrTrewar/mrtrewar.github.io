// ride-v5 rider pose from the air state: board and body turn as far as the run says, grabs blend
// in while held, specials use their old pose. Replaces the timed pose checks of pro-tricks.test.mjs.
import assert from "node:assert/strict";
import test from "node:test";

import { NEUTRAL_POSE, airPose, grabWeight } from "../rider/trick-state-pose.mjs";
import { newAir } from "../sim/tricks.mjs";

const TAU = Math.PI * 2;
const air = (extra) => ({ ...newAir(), time: 0.5, ...extra });

test("without a flight the rider stands neutral", () => {
  assert.equal(airPose(null, 5).boardRoll, NEUTRAL_POSE.boardRoll);
  assert.equal(airPose(null, 5).yaw, 0);
});

test("the board rolls as far as the flip has turned, heelflips the other way", () => {
  const flip = (variant, turns) =>
    airPose(air({ flip: { variant, turns, target: 1, held: false } }));
  assert.equal(flip("kick", 1).boardRoll, TAU);
  assert.equal(flip("kick", 0.5).boardRoll, Math.PI);
  assert.equal(flip("heel", 1).boardRoll, -TAU);
  assert.equal(flip("shuv", 1).boardYaw, Math.PI);
  assert.equal(flip("kick", 2).boardRoll, 2 * TAU);
});

test("the body yaws by the spin halves, backside the other way", () => {
  const spin = (side, halves) =>
    airPose(air({ spin: { side, halves, target: 0, held: true } }));
  assert.equal(spin("frontside", 2).yaw, TAU);
  assert.equal(spin("backside", 1).yaw, -Math.PI);
});

test("a grab blends in over 0.1 s while held and out after release", () => {
  const grab = (extra) =>
    air({ grab: { variant: "indy", held: true, heldTime: 0, posed: false, ...extra } });
  assert.equal(grabWeight(grab({ heldTime: 0 })), 0);
  assert.equal(grabWeight(grab({ heldTime: 0.2 })), 1);
  assert.ok(airPose(grab({ heldTime: 0.2 })).armReach > 0.7);
  const released = grab({ held: false, heldTime: 0.4, releasedAt: 0.44 });
  assert.ok(grabWeight(released) > 0 && grabWeight(released) < 1);
  assert.equal(grabWeight({ ...released, time: 1 }), 0);
});

test("specials take the old special poses", () => {
  const superman = airPose(
    air({
      special: true,
      grab: { variant: "indy", direction: 0, held: true, heldTime: 0.4, posed: true },
    }),
  );
  assert.ok(superman.bodyPitch < -1, "superman lies flat");
  const backflip = airPose(
    air({ special: true, flip: { variant: "heel", turns: 1, target: 1, held: false } }),
  );
  assert.equal(backflip.pitch, TAU);
  assert.equal(backflip.boardRoll, 0);
});

test("every pose value stays finite", () => {
  const state = air({
    flip: { variant: "kick", turns: 1.3, target: 2, held: true },
    spin: { side: "frontside", halves: 2.7, target: 3, held: true },
    special: true,
  });
  assert.ok(Object.values(airPose(state)).every(Number.isFinite));
});
