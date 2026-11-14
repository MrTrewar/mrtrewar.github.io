// Translucent rider that replays the best daily run.
import * as THREE from "three";

import { session } from "../app/session.mjs";
import { ghostAt } from "../progress.mjs";
import { view } from "./scene.mjs";

const geometryCache = new Map();
export const ghostView = { group: null };

function geometry(kind, values) {
  const key = kind + JSON.stringify(values);
  if (!geometryCache.has(key))
    geometryCache.set(key, new THREE[kind](...values));
  return geometryCache.get(key);
}

function addMesh(parent, shape, material, x, y, z) {
  const item = new THREE.Mesh(shape, material);
  item.position.set(x, y, z);
  item.castShadow = false;
  item.receiveShadow = true;
  parent.add(item);
  return item;
}

export function buildGhost() {
  const group = new THREE.Group();
  ghostView.group = group;
  view.scene.add(group);
  const material = new THREE.MeshBasicMaterial({
    color: "#c8f8ef",
    transparent: true,
    opacity: 0.25,
    depthWrite: false,
  });
  const deck = addMesh(
    group,
    geometry("BoxGeometry", [0.48, 0.09, 1.58]),
    material,
    0,
    0.17,
    0,
  );
  addMesh(
    group,
    geometry("BoxGeometry", [0.5, 0.55, 0.4]),
    material,
    0,
    1.1,
    -0.07,
  );
  addMesh(
    group,
    geometry("IcosahedronGeometry", [0.21, 1]),
    material,
    0,
    1.65,
    -0.12,
  );
  for (const z of [-0.4, 0.4])
    addMesh(
      group,
      geometry("CylinderGeometry", [0.12, 0.12, 0.65, 6]),
      material,
      0,
      0.58,
      z,
    );
  deck.rotation.y = 0;
  group.scale.setScalar(1.65);
  group.visible = false;
}

export function updateGhost() {
  const group = ghostView.group;
  if (!group) return;
  const { run, ghostData, state } = session;
  const pose =
    ghostData && ghostAt(ghostData.frames, run.time, session.ghostCursor);
  group.visible = Boolean(
    pose && state === "playing" && Math.abs(pose.distance - run.distance) < 100,
  );
  if (!pose) return;
  session.ghostCursor = pose.cursor;
  group.position.set(0, pose.y, run.distance - pose.distance - pose.x);
}
