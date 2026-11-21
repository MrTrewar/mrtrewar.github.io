// Pixel shadow on the top edge of the surface below the rider: shrinks with height and
// disappears over gaps, so it doubles as a landing aid (spec 6.3).
import * as THREE from "three";

import { OUTLINE_COLOR } from "./post-pass.mjs";
import { snapToGrid } from "./pixel-grid.mjs";
import { shadowWidth, surfaceBelow } from "./shadow-math.mjs";

export { shadowWidth, surfaceBelow };

const PX = 1 / 16;
export class BlobShadow {
  constructor(parent) {
    this.mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 2 * PX).rotateY(Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color: OUTLINE_COLOR,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        fog: false,
      }),
    );
    this.mesh.visible = false;
    parent.add(this.mesh);
  }

  update(run, visible) {
    const surface = visible ? surfaceBelow(run) : null;
    this.mesh.visible = Boolean(surface);
    if (!surface) return;
    // In front of the moss edge (+0.04) and precision marks (+0.08) of jungle-surfaces.mjs.
    const front = surface.type === "rail" ? 0.15 : surface.width / 2 + 0.1;
    this.mesh.position.set(
      front,
      snapToGrid(surface.y) - PX,
      snapToGrid(-run.x),
    );
    this.mesh.scale.z = snapToGrid(shadowWidth(run.y - surface.y));
  }
}
