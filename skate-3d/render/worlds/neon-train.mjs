// The elevated train of Neon District in the backdrop (phase 5 part 2): three cars with lit
// window bands run along the viaduct of the middle layer every few seconds, in whole pixels.
// Reduced motion parks it in the middle of the view.
import * as THREE from "three";

import { NEON } from "../palettes.mjs";
import { snapToGrid } from "../pixel-grid.mjs";
import { ShapeBuilder } from "../shape-builder.mjs";
import { steppedTime } from "../sway-material.mjs";
import { VIADUCT_Y } from "./neon-skyline.mjs";

const PX = 1 / 16;
const CAR = Object.freeze({ length: 5.5, height: 1.3, gap: 0.25, count: 3 });
const TRAIN = Object.freeze({ speed: 14, lap: 150, depth: 0.4 });
// Dark decoration (diorama rule): dimmer than the play layer, so the train never reads as a deck.
const BODY = "#18204a";
const ROOF = "#222c5c";
const WINDOWS = "#b08a4e";
const STRIPE = "#a8385c";

function buildTrain() {
  const shapes = new ShapeBuilder();
  for (let car = 0; car < CAR.count; car++) {
    const left = car * (CAR.length + CAR.gap);
    shapes.rect(left, VIADUCT_Y, CAR.length, CAR.height, BODY);
    shapes.rect(left + 0.2, VIADUCT_Y + CAR.height, CAR.length - 0.4, 3 * PX, ROOF);
    // Window band, a pink stripe under it, dark doors between the windows.
    shapes.rect(left + 0.3, VIADUCT_Y + 0.6, CAR.length - 0.6, 6 * PX, WINDOWS);
    for (let door = 1; door < 4; door++)
      shapes.rect(left + (door * CAR.length) / 4, VIADUCT_Y + 0.5, 3 * PX, 0.7, BODY);
    shapes.rect(left, VIADUCT_Y + 0.3, CAR.length, 2 * PX, STRIPE);
  }
  // Head light at the front (screen right).
  const front = CAR.count * (CAR.length + CAR.gap) - CAR.gap;
  shapes.rect(front - 3 * PX, VIADUCT_Y + 0.2, 3 * PX, 3 * PX, NEON.windows[0]);
  return { geometry: shapes.build(), length: front };
}

export class NeonTrain {
  constructor(root, material, { reducedMotion = false } = {}) {
    const { geometry, length } = buildTrain();
    this.length = length;
    this.reducedMotion = reducedMotion;
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.frustumCulled = false;
    root.add(this.mesh);
  }

  // layer: the middle silhouette layer the viaduct belongs to; camera: current view.
  update(time, layer, camera) {
    const step = this.reducedMotion ? 0 : steppedTime(time);
    const lap = TRAIN.lap;
    // Screen x of the train's left end relative to the camera centre, running to the right.
    const run = ((step * TRAIN.speed) % lap) - lap / 2 - this.length / 2;
    this.mesh.position.set(
      layer.depth + TRAIN.depth,
      layer.mesh.position.y,
      snapToGrid(camera.z - run),
    );
  }
}
