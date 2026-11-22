// The same rider as an angel (spec 16.2, 16.6): no board, turned towards the camera, the arms
// beat like wings on the 12-step clock of the clips, flat feather fans follow the upper arms and
// a pixel halo floats over the head. Built procedurally on the bones of rider v2 (no new clip).
import * as THREE from "three";

import { LAYERS, STEP } from "../rider/clip-state.mjs";
import { rig } from "../rider/rig.mjs";
import { ANGEL_COLORS } from "./angel-shapes.mjs";
import { riderView } from "./rider.mjs";
import { ShapeBuilder } from "./shape-builder.mjs";

// Turn of the figure (rad) so the chest faces the camera: the hips already turn 28° towards it.
const FACE_TURN = -0.95;
const RAISED = (55 * Math.PI) / 180;
const LOWERED = (-38 * Math.PI) / 180;
const HAND_BEND = (14 * Math.PI) / 180;
const SIDES = Object.freeze([
  { upper: "UpperArmL", fore: "ForearmL", hand: "HandL" },
  { upper: "UpperArmR", fore: "ForearmR", hand: "HandR" },
]);
const HALO_TILT = new THREE.Vector3(0.5, 0.87, 0).normalize();

const parts = { wings: [], halo: null, base: new Map(), active: false };
const scratch = {
  from: new THREE.Vector3(),
  to: new THREE.Vector3(),
  dir: new THREE.Vector3(),
  turn: new THREE.Quaternion(),
  world: new THREE.Quaternion(),
  parent: new THREE.Quaternion(),
};

function wingGeometry() {
  const shape = new ShapeBuilder();
  const { cream, pale, stoneLight } = ANGEL_COLORS;
  for (let index = 0; index < 6; index++) {
    const along = 0.15 + index * 0.33;
    const angle = -Math.PI / 2 - 0.15 + index * 0.13;
    shape.leaf(
      along,
      0.05,
      angle,
      0.75 + index * 0.13,
      0.42,
      index % 2 ? pale : stoneLight,
    );
  }
  shape.quad({
    left: 0,
    right: 2.05,
    bottom: -0.22,
    top: 0.12,
    topRight: 0.05,
    hex: cream,
  });
  return shape.build();
}

export function buildAngelFigure() {
  const material = new THREE.MeshBasicMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
  });
  const geometry = wingGeometry();
  parts.wings = SIDES.map(() => {
    const wing = new THREE.Mesh(geometry, material);
    wing.visible = false;
    wing.frustumCulled = false;
    rig.scene.add(wing);
    return wing;
  });
  parts.halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.36, 0.075, 4, 18),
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
export function enterAngelPose() {
  const { clips } = riderView;
  if (!clips || !parts.halo) return;
  for (const layer of LAYERS) clips.setLayer(layer, 0);
  clips.pose("roll", 0);
  rig.skater.scale.set(1, 1, 1);
  rig.skater.rotation.set(0, 0, 0);
  rig.trickRig.scale.set(1, 1, 1);
  rig.trickRig.rotation.set(0, FACE_TURN, 0);
  rig.board.visible = false;
  for (const side of SIDES)
    for (const name of Object.values(side))
      parts.base.set(name, rig.bones.get(name)?.quaternion.clone());
  for (const mesh of [...parts.wings, parts.halo]) mesh.visible = true;
  parts.active = true;
}

export function leaveAngelPose() {
  if (!parts.active) return;
  rig.board.visible = true;
  for (const mesh of [...parts.wings, parts.halo]) mesh.visible = false;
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

// Arm angle above the horizontal for a time in seconds, on whole clip steps.
export function wingAngle(time, period) {
  const stepped = Math.floor(time / STEP) * STEP;
  const phase = (stepped / period) % 1;
  return (
    LOWERED + (RAISED - LOWERED) * (0.5 - 0.5 * Math.cos(phase * Math.PI * 2))
  );
}

export function flapAngel(time, period = 0.5) {
  if (!parts.active) return;
  const angle = wingAngle(time, period);
  for (const side of SIDES)
    for (const name of Object.values(side))
      rig.bones.get(name).quaternion.copy(parts.base.get(name));
  rig.scene.updateMatrixWorld(true);
  const chest = rig.bones.get("Chest").getWorldPosition(new THREE.Vector3());
  SIDES.forEach((side, index) => {
    const upper = rig.bones.get(side.upper);
    const shoulder = upper.getWorldPosition(new THREE.Vector3());
    // Screen right is −z: the arm on that side points to the right.
    const sign = shoulder.z < chest.z ? -1 : 1;
    const out = (value) =>
      scratch.dir.set(0, Math.sin(value), sign * Math.cos(value));
    aim(upper, rig.bones.get(side.fore), out(angle).clone());
    aim(
      rig.bones.get(side.fore),
      rig.bones.get(side.hand),
      out(angle + HAND_BEND).clone(),
    );
    const wing = parts.wings[index];
    wing.position.set(shoulder.x - 0.35, shoulder.y, shoulder.z);
    wing.scale.set(1, 1, -sign);
    wing.rotation.set(sign < 0 ? angle : -angle, 0, 0);
  });
  const head = rig.bones.get("Head").getWorldPosition(new THREE.Vector3());
  parts.halo.position.set(head.x, head.y + 0.95, head.z);
}

// Shows wings and halo for the shader precompile pass only (renderer.compile skips hidden meshes).
export function showAngelParts(visible) {
  for (const mesh of [...parts.wings, parts.halo]) if (mesh) mesh.visible = visible || parts.active;
}
