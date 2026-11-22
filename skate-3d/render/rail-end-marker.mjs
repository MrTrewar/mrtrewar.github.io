// The blinking rail end (spec 3.5): in the last 0.6 s of a grind the final stretch of the rail
// lights up and blinks, so the signal sits where the eye is. Reduced motion shows it steadily.
import * as THREE from "three";

import { snapToGrid } from "./pixel-grid.mjs";

export const RAIL_END = Object.freeze({
  length: 1.6,
  blinkHz: 7.5,
  barColor: "#ff6a3d",
  capColor: "#fff3aa",
});

function marker(color, size) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(...size),
    new THREE.MeshBasicMaterial({ color, fog: false, depthTest: false }),
  );
  mesh.renderOrder = 3;
  return mesh;
}

// true while the blink is in its lit half.
export const railEndLit = (time, reducedMotion = false) =>
  reducedMotion || Math.floor(time * RAIL_END.blinkHz * 2) % 2 === 0;

export class RailEndMarker {
  constructor(overlay, reducedMotion = false) {
    this.reducedMotion = reducedMotion;
    this.group = new THREE.Group();
    this.bar = marker(RAIL_END.barColor, [0.3, 0.19, RAIL_END.length]);
    this.cap = marker(RAIL_END.capColor, [0.3, 0.75, 0.32]);
    this.bar.position.set(0, 0.06, 0);
    this.cap.position.set(0, 0.25, -RAIL_END.length / 2);
    this.group.add(this.bar, this.cap);
    this.group.visible = false;
    overlay.add(this.group);
  }

  hide() {
    this.group.visible = false;
  }

  update(run, time, playing) {
    const rail = playing && run?.grind?.ending && run.surfaceById(run.rail);
    if (!rail) return this.hide();
    const end = rail.at + rail.length / 2;
    this.group.visible = railEndLit(time, this.reducedMotion);
    this.group.position.set(
      0.3,
      rail.y,
      snapToGrid(run.distance) - end + RAIL_END.length / 2,
    );
  }

  get visible() {
    return this.group.visible;
  }
}
