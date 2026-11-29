// The procedural layer over the clips: the pose from the air state (trick-state-pose.mjs) drives
// the trick pivot, the body and the board, and blends the additive layers (tuck, reach, spread,
// legs). Turns move in quarter steps, the landing bounce on the 12-step clock of the clips.
import * as THREE from "three";

import { PUSH } from "../sim/constants.mjs";
import { quantize, squash } from "./clip-state.mjs";
import { BOARD_CENTER, PIVOT, rig } from "./rig.mjs";
import { NEUTRAL_POSE, airPose } from "./trick-state-pose.mjs";

// The old figure was scaled by 1.65; offsets stay at scale 1 so the sprite window (6 units) holds them.
const OFFSET_SCALE = 1;

// The face turns 50° from the profile towards the camera (HEAD_YAW in rider_v2_spec.py).
const FACE_YAW = (50 * Math.PI) / 180;
const facing = new THREE.Vector3();

const clamp01 = (value) => Math.max(0, Math.min(1, value));

// Spins and rodeos would turn the back of the head to the camera and leave a brown tangle. The
// figure is mirrored through the screen plane instead whenever the face points away: the outline
// stays the same, the camera sees the face and the chest, like a flipped 2D sprite.
function cameraMirror(trickRig, stanceSign) {
  facing
    .set(Math.sin(FACE_YAW), 0, -Math.cos(FACE_YAW) * stanceSign)
    .applyQuaternion(trickRig.quaternion);
  return facing.x < 0 ? -1 : 1;
}

export function trickPoseFor(run, state) {
  if (!run || state === "intro") return NEUTRAL_POSE;
  return airPose(run.air, quantize(run.landingTime));
}

export function applyTrickLayer(clips, pose, run, state) {
  const { skater, trickRig, rider, board } = rig;
  // Switch stance mirrors the figure instead of turning its back to the camera.
  const stanceSign = run?.stance && state !== "intro" ? -1 : 1;
  trickRig.scale.z = stanceSign;
  trickRig.rotation.set(pose.pitch, pose.yaw, pose.roll);
  const mirror = cameraMirror(trickRig, stanceSign);
  rider.rotation.x = pose.bodyPitch;
  rider.position.set(
    0,
    -PIVOT + pose.bodyLift * OFFSET_SCALE,
    pose.bodyOffsetZ * OFFSET_SCALE,
  );
  board.position.set(
    pose.boardOffsetX * OFFSET_SCALE,
    BOARD_CENTER - PIVOT + pose.boardLift * OFFSET_SCALE,
    pose.boardOffsetZ * OFFSET_SCALE,
  );
  board.rotation.set(pose.boardPitch, pose.boardYaw, pose.boardRoll);
  clips.setLayer("layer-tuck", pose.tuck / 0.7);
  clips.setLayer("layer-reach", pose.armReach);
  clips.setLayer("layer-spread", Math.abs(pose.armSpread) / 1.5);
  clips.setLayer("layer-legs", pose.legSpread / 0.25);
  const height = squash(run, state);
  skater.scale.set(
    mirror / Math.sqrt(height),
    height,
    1 / Math.sqrt(height),
  );
}

// Lean in the screen plane: forward while pushing, back while braking (push 0.85..1.15).
export function leanAngle(run, state) {
  if (!run || state === "intro" || run.rail !== null) return 0;
  // Full lean at the end of the push or brake range (since gate C ×1.45 / ×0.5).
  const range = run.push >= 1 ? PUSH.max - 1 : 1 - PUSH.min;
  const lean = clamp01(Math.abs(run.push - 1) / range);
  return lean * -Math.sign(run.push - 1) * 0.12;
}
