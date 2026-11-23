// The same rider as an angel (spec 16.2, 16.6): no board, turned towards the camera, and no
// wings (user, 2026-11-23: "keine flügel … wirklich nur mit den Armen"). The bare arms beat up and
// down on the 12-step clock of the clips, the forearms trail each stroke like a wing tip and the
// body lifts on the down stroke; a small pixel halo floats over the head. Built procedurally on
// the bones of rider v2 (no new clip).
import * as THREE from "three";

import { LAYERS, STEP } from "../rider/clip-state.mjs";
import { rig } from "../rider/rig.mjs";
import { ANGEL_COLORS } from "./angel-shapes.mjs";

// Turn of the figure (rad) so the chest faces the camera: the hips already turn 28° towards it.
const FACE_TURN = -0.95;
// Arm angle above the horizontal at the top and the bottom of a stroke (wider than with wings,
// so flying with bare arms reads at game size).
const RAISED = (72 * Math.PI) / 180;
const LOWERED = (-52 * Math.PI) / 180;
// The forearm trails the stroke by up to this angle (bent down while the arm rises, up while it
// beats down), the hand a little more.
const TRAIL = (30 * Math.PI) / 180;
const HAND_TRAIL = (16 * Math.PI) / 180;
// The body rises this far (units) at the end of the down stroke.
const BOB = 0.14;
const SIDES = Object.freeze([
  { upper: "UpperArmL", fore: "ForearmL", hand: "HandL" },
  { upper: "UpperArmR", fore: "ForearmR", hand: "HandR" },
]);
const HALO_TILT = new THREE.Vector3(0.5, 0.87, 0).normalize();

const parts = { halo: null, base: new Map(), active: false };
const scratch = {
  from: new THREE.Vector3(),
  to: new THREE.Vector3(),
  dir: new THREE.Vector3(),
  turn: new THREE.Quaternion(),
  world: new THREE.Quaternion(),
  parent: new THREE.Quaternion(),
};

export function buildAngelFigure() {
  parts.halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.26, 0.06, 4, 14),
    new THREE.MeshBasicMaterial({ color: ANGEL_COLORS.gold }),
  );
  parts.halo.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 0, 1),
    HALO_TILT,
  );
  parts.halo.visible = false;
  rig.scene.add(parts.halo);
}

// Standing pose without board, layers off; remembers the arm bones' local turns.
export function enterAngelPose(clips) {
  if (!clips || !parts.halo) return;
  for (const layer of LAYERS) clips.setLayer(layer, 0);
  clips.pose("roll", 0);
  rig.skater.scale.set(1, 1, 1);
  rig.skater.rotation.set(0, 0, 0);
  rig.trickRig.scale.set(1, 1, 1);
  rig.trickRig.rotation.set(0, 0, 0);
  const head = rig.bones.get("Head");
  rig.scene.updateMatrixWorld(true);
  const facing = head.getWorldQuaternion(new THREE.Quaternion());
  rig.trickRig.rotation.set(0, FACE_TURN, 0);
  rig.board.visible = false;
  for (const name of [...SIDES.flatMap(Object.values), "Head"])
    parts.base.set(name, rig.bones.get(name)?.quaternion.clone());
  // The body turns to the camera, the head keeps the three-quarter view its face texture was
  // projected for (turned with the body, the far side of the face showed hair and ear cup).
  rig.scene.updateMatrixWorld(true);
  head.quaternion.copy(
    head.parent.getWorldQuaternion(scratch.parent).invert().multiply(facing),
  );
  head.updateMatrixWorld(true);
  parts.halo.visible = true;
  parts.active = true;
}

export function leaveAngelPose() {
  if (!parts.active) return;
  rig.board.visible = true;
  parts.halo.visible = false;
  for (const [name, quaternion] of parts.base)
    rig.bones.get(name)?.quaternion.copy(quaternion);
  parts.active = false;
}

// Turns a bone so the line to its child joint points along `direction` (world space).
function aim(bone, child, direction) {
  const { from, to, turn, world, parent } = scratch;
  bone.getWorldPosition(from);
  child.getWorldPosition(to);
  turn.setFromUnitVectors(to.sub(from).normalize(), direction);
  bone.getWorldQuaternion(world);
  bone.parent.getWorldQuaternion(parent);
  bone.quaternion.copy(parent.invert().multiply(turn.multiply(world)));
  bone.updateMatrixWorld(true);
}

// One stroke for a time in seconds, on whole clip steps: arm angle above the horizontal, the
// trail of the forearm (positive while the arm beats down) and the body lift (0 … 1).
export function wingStroke(time, period) {
  const stepped = Math.floor(time / STEP) * STEP;
  const phase = ((stepped / period) % 1) * Math.PI * 2;
  const height = 0.5 - 0.5 * Math.cos(phase);
  return {
    angle: LOWERED + (RAISED - LOWERED) * height,
    trail: -Math.sin(phase),
    lift: 0.5 + 0.5 * Math.cos(phase + 0.9),
  };
}

export const wingAngle = (time, period) => wingStroke(time, period).angle;

// Poses the arms for this time; returns the body lift in units (the figure rises on the beat).
export function flapAngel(time, period = 0.5) {
  if (!parts.active) return 0;
  const { angle, trail, lift } = wingStroke(time, period);
  for (const side of SIDES)
    for (const name of Object.values(side))
      rig.bones.get(name).quaternion.copy(parts.base.get(name));
  rig.scene.updateMatrixWorld(true);
  const chest = rig.bones.get("Chest").getWorldPosition(new THREE.Vector3());
  for (const side of SIDES) {
    const upper = rig.bones.get(side.upper);
    const shoulder = upper.getWorldPosition(new THREE.Vector3());
    // Screen right is −z: the arm on that side points to the right.
    const sign = shoulder.z < chest.z ? -1 : 1;
    const out = (value) =>
      scratch.dir.set(0, Math.sin(value), sign * Math.cos(value)).clone();
    const fore = angle + TRAIL * trail;
    aim(upper, rig.bones.get(side.fore), out(angle));
    aim(rig.bones.get(side.fore), rig.bones.get(side.hand), out(fore));
    const hand = rig.bones.get(side.hand);
    const tip = hand.children[0];
    if (tip) aim(hand, tip, out(fore + HAND_TRAIL * trail));
  }
  const head = rig.bones.get("Head").getWorldPosition(new THREE.Vector3());
  parts.halo.position.set(head.x, head.y + 0.9, head.z);
  return BOB * lift;
}

// Shows the halo for the shader precompile pass only (renderer.compile skips hidden meshes).
export function showAngelParts(visible) {
  if (parts.halo) parts.halo.visible = visible || parts.active;
}
