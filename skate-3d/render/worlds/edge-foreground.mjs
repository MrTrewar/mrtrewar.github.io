// Near-black overlay shapes glued to the top and bottom screen edges (spec 6.1, steps 5 and 6),
// scrolling a little faster than the play layer. The worlds pass their two ShapeBuilders: the top
// one hangs down from y = 0, the bottom one rises from y = 0.
import * as THREE from "three";

import { snapToGrid } from "../pixel-grid.mjs";
import { steppedTime, swayMaterial } from "../sway-material.mjs";

const PARALLAX = 1.25;
const wrap = (value, period) => ((value % period) + period) % period;

export class EdgeForeground {
  constructor(root, { top, bottom, period, bottomLift = 0.9 }, { reducedMotion = false } = {}) {
    this.period = period;
    this.bottomLift = bottomLift;
    this.material = swayMaterial({ reducedMotion });
    this.top = new THREE.Mesh(top.build(period, 3), this.material);
    this.bottom = new THREE.Mesh(bottom.build(period, 3), this.material);
    for (const mesh of [this.top, this.bottom]) {
      mesh.position.x = 6;
      mesh.frustumCulled = false;
      root.add(mesh);
    }
  }

  update(distance, time, camera) {
    this.material.userData.uniforms.swayTime.value = steppedTime(time);
    const z = snapToGrid(wrap((distance - camera.z) * PARALLAX, this.period) + camera.z);
    this.top.position.set(6, snapToGrid(camera.y + camera.height / 2 - 1), z);
    this.bottom.position.set(6, snapToGrid(camera.y - camera.height / 2 + this.bottomLift), z);
  }
}
