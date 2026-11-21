// The procedural layer over the clips: the 19 trick poses of trick-pose.mjs drive the trick pivot,
// the body and the board, and blend the additive layers (tuck, reach, spread, legs). Everything is
// sampled on the 12-step clock, so tricks move in the same rhythm as the clips.
import { trickPose } from "../trick-pose.mjs";
import { quantize, squash } from "./clip-state.mjs";
import { BOARD_CENTER, PIVOT, rig } from "./rig.mjs";

const NEUTRAL = trickPose(null, 0, 1);
// The old figure was scaled by 1.65; offsets stay at scale 1 so the sprite window (6 units) holds them.
const OFFSET_SCALE = 1;

const clamp01 = (value) => Math.max(0, Math.min(1, value));

export function trickPoseFor(run, state) {
  if (!run || state === "intro") return NEUTRAL;
  return trickPose(
    run.activeTrick,
    quantize(run.jumpTime),
    quantize(run.landingTime),
  );
}

export function applyTrickLayer(clips, pose, run, state) {
  const { skater, trickRig, rider, board } = rig;
  // Switch stance mirrors the figure instead of turning its back to the camera.
  trickRig.scale.z = run?.stance && state !== "intro" ? -1 : 1;
  trickRig.rotation.set(pose.pitch, pose.yaw, pose.roll);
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
  skater.scale.set(1 / Math.sqrt(height), height, 1 / Math.sqrt(height));
}

// Lean in the screen plane: forward when steering ahead, with the balance on a rail.
export function leanAngle(run, state) {
  if (!run || state === "intro") return 0;
  if (run.rail) return -run.balance * 0.35;
  return clamp01(Math.abs(run.vx) / 12) * -Math.sign(run.vx) * 0.12;
}
