// Near-black overlay shapes at the top and bottom screen edges (spec 6.1, steps 5 and 6), running
// past faster than the play layer; placement in edge-parallax.mjs. The worlds pass their two
// ShapeBuilders: the top one hangs down from y = 0, the bottom one rises from y = 0.
import * as THREE from "three";

import { steppedTime, swayMaterial } from "../sway-material.mjs";
import { edgePlacement } from "./edge-parallax.mjs";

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
    const { z, topY, bottomY } = edgePlacement(distance, camera, this);
    this.top.position.set(6, topY, z);
    this.bottom.position.set(6, bottomY, z);
  }
}
