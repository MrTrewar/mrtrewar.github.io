// Overlay in front of the play layer: near-black fronds only at the top and bottom screen
// edges, and river mist that swallows the feet of the supports (spec 6.1, steps 5 and 6).
import * as THREE from "three";

import { JUNGLE } from "../palettes.mjs";
import { snapToGrid } from "../pixel-grid.mjs";
import { ShapeBuilder, seededRandom } from "../shape-builder.mjs";
import { steppedTime, swayMaterial } from "../sway-material.mjs";

const PERIOD = 60;
const PARALLAX = 1.25;
const MIST_TOP = -8.3;
const wrap = (value, period) => ((value % period) + period) % period;

function canopyEdge(random) {
  const shapes = new ShapeBuilder();
  for (let x = -PERIOD / 2; x < PERIOD / 2; x += 3 + random() * 6) {
    const hang = 1.2 + random() * 2.4;
    for (let leaf = 0; leaf < 4; leaf++)
      shapes.leaf(
        x + leaf * 0.5,
        0,
        -Math.PI / 2 + (leaf - 1.5) * 0.35,
        hang,
        hang * 0.3,
        JUNGLE.foreground,
      );
    if (random() > 0.6)
      shapes.quad({
        left: x + 1,
        right: x + 1.125,
        bottom: -hang - 2.5,
        top: 0,
        hex: JUNGLE.foreground,
        sway: [1, 0],
      });
  }
  shapes.rect(-PERIOD / 2, 0, PERIOD, 1.5, JUNGLE.foreground);
  return shapes;
}

function grassEdge(random) {
  const shapes = new ShapeBuilder();
  for (let x = -PERIOD / 2; x < PERIOD / 2; x += 1.5 + random() * 3) {
    shapes.frond(x, 0, 0.8 + random() * 1.4, JUNGLE.foreground, 0.9, 4);
  }
  shapes.rect(-PERIOD / 2, -3, PERIOD, 3.05, JUNGLE.foreground);
  return shapes;
}

export class JungleForeground {
  constructor(root, { reducedMotion = false } = {}) {
    const random = seededRandom(4242);
    this.reducedMotion = reducedMotion;
    this.material = swayMaterial({ reducedMotion });
    this.top = new THREE.Mesh(
      canopyEdge(random).build(PERIOD, 3),
      this.material,
    );
    this.bottom = new THREE.Mesh(
      grassEdge(random).build(PERIOD, 3),
      this.material,
    );
    this.mist = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 1.1).rotateY(Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color: JUNGLE.mist,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        fog: false,
      }),
    );
    this.haze = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 0.5).rotateY(Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color: JUNGLE.mist,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        fog: false,
      }),
    );
    for (const mesh of [this.top, this.bottom, this.mist, this.haze]) {
      mesh.position.x = 6;
      mesh.frustumCulled = false;
      root.add(mesh);
    }
  }

  // camera: { z, y, width, height }; edges stay glued to the screen border.
  update(distance, time, camera) {
    const step = steppedTime(time);
    this.material.userData.uniforms.swayTime.value = step;
    // Scrolls with the camera, not with the rider (he moves in the frame since gate C, 2nd showing).
    const z = snapToGrid(
      wrap((distance - camera.z) * PARALLAX, PERIOD) + camera.z,
    );
    this.top.position.set(6, snapToGrid(camera.y + camera.height / 2 - 1), z);
    this.bottom.position.set(
      6,
      snapToGrid(camera.y - camera.height / 2 + 0.9),
      z,
    );
    const bob = this.reducedMotion
      ? 0
      : Math.round(Math.sin(step * 2) * 1) / 16;
    this.mist.position.set(6, snapToGrid(MIST_TOP - 0.55) + bob, camera.z);
    this.haze.position.set(6, snapToGrid(MIST_TOP + 0.25) - bob, camera.z);
  }
}
