// ride-v5: the rider pose follows the air state of the run (spec 3.3) instead of a fixed
// animation. The board turns as far as the flip has turned, the body as far as the spin, the
// grab holds while the key is down. Specials reuse the poses of trick-pose.mjs. Pure, no three.js.
import { trickPose } from "../trick-pose.mjs";
import { trickName } from "../sim/trick-names.mjs";
import { trickPieces } from "../sim/tricks.mjs";

const TAU = Math.PI * 2;
// A typical flight lasts 1.05 s (spec 3.2); the body tucks and lifts over it.
const FLIGHT_SECONDS = 1.05;
// Board and body turn in quarter steps, which matches the 12-step clock of the clips.
const QUARTER = 4;
const GRAB_BLEND_SECONDS = 0.1;
const GRAB_RELEASE_SECONDS = 0.12;
const GRAB_SPECIALS = ["superman", "christair", "rocketair"];

const clamp01 = (value) => Math.max(0, Math.min(1, value));
const stepped = (value) => Math.round(value * QUARTER) / QUARTER;

export const NEUTRAL_POSE = Object.freeze(trickPose(null, 0, 1));

// 0..1: how far the grab pose is in (blends in while held, out after release).
export function grabWeight(air) {
  const grab = air?.grab;
  if (!grab) return 0;
  if (grab.held) return clamp01(grab.heldTime / GRAB_BLEND_SECONDS);
  const since = air.time - (grab.releasedAt ?? air.time);
  const peak = clamp01(grab.heldTime / GRAB_BLEND_SECONDS);
  return peak * clamp01(1 - since / GRAB_RELEASE_SECONDS);
}

function specialId(air) {
  if (!air.special) return null;
  const piece = trickPieces(air)[0];
  return piece ? trickName(piece, true).id : null;
}

function applyFlip(pose, air, special) {
  const { flip } = air;
  if (!flip) return;
  const turn = stepped(flip.turns) * TAU;
  if (special === "backflip" || special === "doublebackflip") {
    pose.pitch = turn;
    pose.tuck = Math.max(pose.tuck, 0.6);
    return;
  }
  if (flip.variant === "kick") pose.boardRoll = turn;
  if (flip.variant === "heel") pose.boardRoll = -turn;
  // A shuvit turns the board half a turn per flip count (180° pop shuvit).
  if (flip.variant === "shuv") pose.boardYaw = turn / 2;
}

function applySpin(pose, air, special) {
  const { spin } = air;
  if (!spin) return;
  const sign = spin.side === "backside" ? -1 : 1;
  const half = stepped(spin.halves);
  pose.yaw = sign * half * Math.PI;
  pose.armSpread = -0.5;
  if (special === "mctwist") pose.pitch = -(half / 3) * TAU;
  if (special === "rodeo900") pose.pitch = (half / 5) * TAU;
}

const GRAB_POSES = Object.freeze({
  indy: { tuck: 0.65, armReach: 0.75, roll: -0.18 },
  nose: { tuck: 0.55, armReach: 0.9, boardPitch: 0.35 },
  melon: { tuck: 0.65, armReach: 0.75, roll: 0.18 },
});

function applyGrab(pose, air, special) {
  const weight = grabWeight(air);
  if (!weight) return;
  if (GRAB_SPECIALS.includes(special)) {
    const peak = trickPose({ id: special, duration: 1 }, 0.5);
    for (const key of Object.keys(pose))
      pose[key] += (peak[key] - NEUTRAL_POSE[key]) * weight;
    return;
  }
  const target = GRAB_POSES[air.grab.variant];
  for (const [key, value] of Object.entries(target))
    pose[key] = pose[key] + (value - pose[key]) * weight;
}

// air: run.air during a flight; landingTime: seconds since the last touchdown.
export function airPose(air, landingTime = 1) {
  if (!air) return trickPose(null, 0, landingTime);
  const pose = { ...NEUTRAL_POSE };
  const lift = Math.sin(Math.PI * clamp01(air.time / FLIGHT_SECONDS));
  pose.tuck = lift * 0.2;
  pose.bodyLift = lift * 0.22;
  pose.armSpread = lift * 0.55;
  const special = specialId(air);
  applyFlip(pose, air, special);
  applySpin(pose, air, special);
  applyGrab(pose, air, special);
  return pose;
}
