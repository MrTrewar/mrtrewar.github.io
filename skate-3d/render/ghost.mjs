// The daily ghost (spec 12): a translucent rider that shows where the best attempt of the day is,
// and what it does. Position and trick come from the ghost's own simulation
// (meta/ghost-replay.mjs), the pose from the same air state as the rider's
// (rider/trick-state-pose.mjs). Two meshes with one material, so two draw calls.
import * as THREE from "three";

import { mergeGeometries } from "../vendor/BufferGeometryUtils.js";
import { session } from "../app/session.mjs";
import { airPose } from "../rider/trick-state-pose.mjs";
import { view } from "./scene.mjs";

// Scale that makes the blocks as tall as the rider sprite on screen, and the height the tricks
// turn around.
const SCALE = 1.9;
const PIVOT = 0.95;
// The ghost is drawn only near the player: this many units ahead or behind.
const SHOWN_WITHIN = 100;
const TUCK_SQUASH = 0.35;
const BODY_PARTS = Object.freeze([
  { size: [0.5, 0.62, 0.4], at: [0, 1.12, -0.05] },
  { size: [0.36, 0.36, 0.36], at: [0, 1.66, -0.1] },
  { size: [0.2, 0.6, 0.2], at: [0, 0.51, -0.38] },
  { size: [0.2, 0.6, 0.2], at: [0, 0.51, 0.38] },
]);
const DECK = Object.freeze({ size: [0.48, 0.09, 1.58], height: 0.17 });

export const ghostView = { group: null, pivot: null, body: null, board: null };

function bodyGeometry() {
  const boxes = BODY_PARTS.map(({ size, at }) =>
    new THREE.BoxGeometry(...size).translate(at[0], at[1] - PIVOT, at[2]),
  );
  const merged = mergeGeometries(boxes);
  for (const box of boxes) box.dispose();
  return merged;
}

export function buildGhost() {
  const material = new THREE.MeshBasicMaterial({
    color: "#c8f8ef",
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
  });
  const group = new THREE.Group();
  const pivot = new THREE.Group();
  const body = new THREE.Mesh(bodyGeometry(), material);
  const board = new THREE.Mesh(new THREE.BoxGeometry(...DECK.size), material);
  pivot.position.y = PIVOT;
  board.position.y = DECK.height - PIVOT;
  pivot.add(body, board);
  group.add(pivot);
  group.scale.setScalar(SCALE);
  group.visible = false;
  view.overlay.add(group);
  Object.assign(ghostView, { group, pivot, body, board });
}

// The figure turns like the rider: flips roll the board, spins turn the body, grabs tuck it.
function poseGhost(ghostRun) {
  const { pivot, body, board } = ghostView;
  const pose = airPose(ghostRun.air, ghostRun.landingTime);
  pivot.rotation.set(pose.pitch, pose.yaw, pose.roll);
  board.rotation.set(pose.boardPitch, pose.boardYaw, pose.boardRoll);
  body.scale.y = 1 - TUCK_SQUASH * pose.tuck;
}

export function updateGhost() {
  const { group } = ghostView;
  if (!group) return;
  const { run, ghost, state } = session;
  const ghostRun = ghost?.run;
  const gap = ghostRun ? run.distance - ghostRun.distance : 0;
  group.visible = Boolean(
    ghostRun &&
    state === "playing" &&
    !ghostRun.dead &&
    Math.abs(gap) < SHOWN_WITHIN,
  );
  if (!group.visible) return;
  group.position.set(0, ghostRun.y, gap);
  poseGhost(ghostRun);
}
