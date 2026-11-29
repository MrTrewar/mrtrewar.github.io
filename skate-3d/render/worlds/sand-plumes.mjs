// Sand plumes of Pharaoh Dunes (phase 5 part 2): streaks of sand blown off the near dune crests,
// drifting against the ride between the silhouettes and the play layer. One InstancedMesh, whole
// pixels, ten steps a second; off with reduced motion.
import * as THREE from "three";

import { DUNES } from "../palettes.mjs";
import { snapToGrid } from "../pixel-grid.mjs";
import { steppedTime } from "../sway-material.mjs";

const COUNT = 28;
const DEPTH = -20;
const WIND = 9;
const transform = new THREE.Object3D();

export class SandPlumes {
  constructor(root, { reducedMotion = false } = {}) {
    this.mesh = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1, 1).rotateY(Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: DUNES.plume, transparent: true, opacity: 0.5, depthWrite: false, fog: false }),
      COUNT,
    );
    this.mesh.position.x = DEPTH;
    this.mesh.frustumCulled = false;
    this.mesh.visible = !reducedMotion;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.phase = Array.from({ length: COUNT }, (_, index) => ({
      z: (index * 0.379) % 1,
      y: (index * 0.613) % 1,
      length: 0.5 + ((index * 0.271) % 1) * 1.5,
    }));
    root.add(this.mesh);
  }

  setReducedMotion(value) {
    this.mesh.visible = !value;
  }

  get blowing() {
    return this.mesh.visible;
  }

  update(distance, time, camera) {
    if (!this.mesh.visible) return;
    const step = steppedTime(time);
    const span = camera.width + 6;
    this.phase.forEach((phase, index) => {
      const travel = (phase.z * span + step * WIND + (distance - camera.z) * 0.6) % span;
      const z = camera.z + span / 2 - travel;
      const y = -8.8 + phase.y * 3 + Math.sin(step * 1.3 + index) * 0.25;
      transform.position.set(0, snapToGrid(y), snapToGrid(z));
      transform.scale.set(1, 1 / 16, snapToGrid(phase.length));
      transform.updateMatrix();
      this.mesh.setMatrixAt(index, transform.matrix);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
