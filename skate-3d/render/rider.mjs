// The skater model: loading, splitting into rider and board, and per-frame posing.
import * as THREE from "three";

import { CHALLENGES } from "../progress.mjs";
import { session } from "../app/session.mjs";
import { trickPose } from "../trick-pose.mjs";
import { GLTFLoader } from "../vendor/GLTFLoader.js";
import { BlobShadow } from "./blob-shadow.mjs";
import { snapToGrid } from "./pixel-grid.mjs";
import { view } from "./scene.mjs";

const MODEL_URL = "./assets/pixel-rider.glb?v=side-jungle-v4";

export const rig = {
  skater: null,
  trickRig: null,
  rider: null,
  board: null,
  deckMaterial: null,
  bones: new Map(),
  shadow: null,
};

export async function loadRider() {
  const loader = new GLTFLoader();
  const model = await loader.loadAsync(MODEL_URL);
  const skater = new THREE.Group();
  const trickRig = new THREE.Group();
  const rider = new THREE.Group();
  const board = new THREE.Group();
  Object.assign(rig, { skater, trickRig, rider, board });
  skater.add(trickRig);
  trickRig.add(rider, board);
  board.position.y = 0.16;
  view.scene.add(skater);
  rig.shadow = new BlobShadow(view.scene);
  view.scene.updateMatrixWorld(true);
  // Preserve exported mesh transforms when splitting the Blender asset for tricks.
  model.scene.updateMatrixWorld(true);
  for (const child of [...model.scene.children]) {
    (child.name.startsWith("Board") ? board : rider).attach(child);
  }
  skater.scale.setScalar(1.65);
  rider.traverse((object) => {
    if (object.isBone)
      rig.bones.set(object.name, {
        bone: object,
        rest: object.rotation.clone(),
      });
  });
  board.traverse((object) => {
    if (!object.isMesh || !object.name.startsWith("Board.Deck")) return;
    object.material = object.material.clone();
    rig.deckMaterial = object.material;
  });
}

export function applyDeck() {
  if (!rig.deckMaterial) return;
  const unlocked = CHALLENGES.find(
    (challenge) => challenge.id === session.progress.selected,
  );
  rig.deckMaterial.color.set(unlocked?.color || "#ffffff");
}

function rotateJoint(name, x = 0, z = 0) {
  const joint = rig.bones.get(name);
  if (!joint) return;
  joint.bone.rotation.copy(joint.rest);
  joint.bone.rotation.x += x;
  joint.bone.rotation.z += z;
}

export function animateSkater(dt, isIntro) {
  const { run, state } = session;
  const { skater, trickRig, rider, board } = rig;
  const pose = trickPose(
    isIntro ? null : run.activeTrick,
    run.jumpTime,
    run.landingTime,
  );
  skater.visible = state !== "crashing" && state !== "over";
  // Whole game pixels, like the surfaces, so rider and deck never drift apart by a sub-pixel.
  skater.position.set(
    0,
    isIntro ? 0 : snapToGrid(run.y - (run.rail ? 0.1 : 0)),
    isIntro ? 0 : snapToGrid(-run.x),
  );
  rig.shadow.update(run, !isIntro && skater.visible);
  const lean = isIntro ? 0 : run.rail ? run.balance * 0.16 : -run.vx * 0.018;
  skater.rotation.z = THREE.MathUtils.damp(skater.rotation.z, lean, 9, dt);
  skater.rotation.y = THREE.MathUtils.damp(
    skater.rotation.y,
    isIntro ? 0.18 : 0,
    6,
    dt,
  );
  trickRig.rotation.set(
    pose.pitch,
    pose.yaw + (isIntro ? 0 : run.stance * Math.PI),
    pose.roll,
  );
  rider.rotation.x = pose.bodyPitch;
  rider.position.z = pose.bodyOffsetZ;
  rider.position.y = pose.bodyLift - (pose.tuck + pose.landing) * 0.15;
  const bend = pose.tuck + pose.landing;
  const railArms = run.rail ? 0.3 : 0;
  rotateJoint(
    "Torso",
    bend * 0.35 + pose.torsoBend,
    run.rail ? -run.balance * 0.2 : 0,
  );
  rotateJoint("Head", -bend * 0.25);
  rotateJoint("ThighBack", bend * 0.9 + pose.legSpread);
  rotateJoint("ShinBack", -bend * 1.25);
  rotateJoint("ThighFront", -bend * 0.7 - pose.legSpread);
  rotateJoint("ShinFront", bend * 1.1);
  rotateJoint(
    "UpperArmL",
    pose.tuck * 0.8 + pose.armReach,
    -pose.armSpread - railArms,
  );
  rotateJoint(
    "UpperArmR",
    -pose.tuck * 0.8 + pose.armReach,
    pose.armSpread + railArms,
  );
  rotateJoint("ForearmL", -pose.tuck * 0.5 - pose.armReach * 0.6);
  rotateJoint("ForearmR", pose.tuck * 0.5 - pose.armReach * 0.6);
  board.position.set(
    pose.boardOffsetX,
    0.16 + pose.boardLift,
    pose.boardOffsetZ,
  );
  board.rotation.set(pose.boardPitch, pose.boardYaw, pose.boardRoll);
  if (run.rail && !isIntro) trickRig.rotation.y = run.stance * Math.PI + 0.05;
  if (state === "over") {
    trickRig.rotation.z = -0.7;
    board.rotation.y = 0.8;
  }
}
