// Enemies and shots of the angel section as one InstancedMesh per kind (spec 7.7), placed on
// whole game pixels in the play scene, plus pixel bursts from the particle pool in the overlay.
// Same axes as the side camera: the camera looks from +x, screen right is −z, up is +y.
import * as THREE from "three";

import { ParticlePool } from "./particle-pool.mjs";
import { snapToGrid } from "./pixel-grid.mjs";
import {
  ANGEL_COLORS,
  blockShape,
  featherShape,
  ghostShape,
  idolShape,
  knotShape,
  orbShape,
} from "./angel-shapes.mjs";

const CAPACITY = Object.freeze({ enemy: 40, shot: 120, orb: 90 });
// Depth in front of the play plane: shots over enemies, enemy shots in front of everything.
const DEPTH = Object.freeze({
  knot: 0,
  block: -0.5,
  idol: -0.3,
  ghost: 0.2,
  shot: 1,
  orb: 2,
});
const BURST_COLORS = Object.freeze({
  knot: [ANGEL_COLORS.lime, ANGEL_COLORS.leafLight],
  block: [ANGEL_COLORS.stone, ANGEL_COLORS.stoneLight],
  idol: [ANGEL_COLORS.lime, ANGEL_COLORS.stone],
  ghost: [ANGEL_COLORS.purple, ANGEL_COLORS.pale],
  angel: [ANGEL_COLORS.gold, ANGEL_COLORS.cream],
});
const transform = new THREE.Object3D();
const tint = new THREE.Color();

function instanced(scene, geometry, capacity) {
  const material = new THREE.MeshBasicMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    fog: false,
  });
  const mesh = new THREE.InstancedMesh(geometry, material, capacity);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.count = 0;
  scene.add(mesh);
  return mesh;
}

function place(mesh, index, x, y, depth, tilt = 0) {
  transform.position.set(depth, snapToGrid(y), -snapToGrid(x));
  transform.rotation.set(tilt, 0, 0);
  transform.updateMatrix();
  mesh.setMatrixAt(index, transform.matrix);
}

export class AngelActors {
  constructor(play, overlay) {
    this.meshes = {
      knot: instanced(play, knotShape(), CAPACITY.enemy),
      block: instanced(play, blockShape(), CAPACITY.enemy),
      idol: instanced(play, idolShape(), CAPACITY.enemy),
      ghost: instanced(play, ghostShape(), CAPACITY.enemy),
    };
    this.shots = instanced(play, featherShape(), CAPACITY.shot);
    this.orbs = instanced(play, orbShape(), CAPACITY.orb);
    this.particles = new ParticlePool(overlay, 220);
  }

  // Draws the run's lists; the field's x = 0 is the view centre.
  update(run, dt) {
    const counts = { knot: 0, block: 0, idol: 0, ghost: 0 };
    for (const enemy of run?.enemies ?? []) {
      const mesh = this.meshes[enemy.kind];
      if (counts[enemy.kind] >= CAPACITY.enemy) continue;
      place(mesh, counts[enemy.kind]++, enemy.x, enemy.y, DEPTH[enemy.kind]);
    }
    for (const [kind, mesh] of Object.entries(this.meshes)) {
      mesh.count = counts[kind];
      mesh.instanceMatrix.needsUpdate = true;
    }
    this.shots.count = this.fill(
      this.shots,
      run?.shots ?? [],
      DEPTH.shot,
      CAPACITY.shot,
    );
    this.orbs.count = this.fill(
      this.orbs,
      run?.enemyShots ?? [],
      DEPTH.orb,
      CAPACITY.orb,
    );
    this.particles.update(dt, 0, false);
  }

  fill(mesh, list, depth, capacity) {
    const count = Math.min(list.length, capacity);
    for (let index = 0; index < count; index++)
      place(mesh, index, list[index].x, list[index].y, depth);
    mesh.instanceMatrix.needsUpdate = true;
    return count;
  }

  // A burst of square pixels: `size` pieces in the colours of the kind.
  burst(kind, x, y, size = 14, speed = 7) {
    const colors = BURST_COLORS[kind] || BURST_COLORS.angel;
    for (let index = 0; index < size; index++) {
      const item = this.particles.spawn();
      if (!item) return;
      const angle = (index / size) * Math.PI * 2 + Math.random() * 0.4;
      const pace = speed * (0.4 + Math.random() * 0.6);
      item.life = item.total = 0.35 + Math.random() * 0.35;
      item.size = 0.18 + Math.random() * 0.16;
      item.position.set(3, y, -x);
      item.velocity.set(0, Math.sin(angle) * pace, -Math.cos(angle) * pace);
      item.gravity = -6;
      item.drag = 2.5;
      item.tint = tint.set(colors[index % colors.length]).clone();
    }
  }

  get activeParticles() {
    return this.particles.activeCount;
  }

  reset() {
    this.particles.reset();
    for (const mesh of [...Object.values(this.meshes), this.shots, this.orbs])
      mesh.count = 0;
  }
}
