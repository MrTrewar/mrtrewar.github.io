// Sparks and smoke as two InstancedMeshes instead of one mesh per particle (spec section 7).
// Since phase 3 the spark mesh also carries tinted pieces (landing dust, speed lines, board trail):
// `tint` overrides the spark colour, `length` makes an axis-aligned streak along z, `gravity`
// replaces the default fall and `drag` slows a piece down.
import * as THREE from "three";

const SPARK_COLORS = ["#fff3ac", "#ffcf4d", "#ff8e29", "#c45225"].map(
  (hex) => new THREE.Color(hex),
);
const SMOKE_COLOR = "#48514a";
const transform = new THREE.Object3D();
const FRESH = Object.freeze({
  smoke: false,
  color: 0,
  stretch: false,
  tint: null,
  length: 0,
  gravity: null,
  drag: 0,
});

function instanced(parent, material, capacity) {
  const mesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 1, 1),
    material,
    capacity,
  );
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.count = 0;
  parent.add(mesh);
  return mesh;
}

export class ParticlePool {
  constructor(parent, capacity) {
    this.sparks = instanced(
      parent,
      new THREE.MeshBasicMaterial({ fog: false }),
      capacity,
    );
    this.sparks.setColorAt(0, SPARK_COLORS[0]);
    this.sparks.instanceColor.setUsage(THREE.DynamicDrawUsage);
    this.smoke = instanced(
      parent,
      new THREE.MeshBasicMaterial({
        color: SMOKE_COLOR,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
        fog: false,
      }),
      capacity,
    );
    this.items = Array.from({ length: capacity }, () => ({
      life: 0,
      total: 1,
      size: 0.05,
      smoke: false,
      color: 0,
      stretch: false,
      tint: null,
      length: 0,
      gravity: null,
      drag: 0,
      position: new THREE.Vector3(),
      velocity: new THREE.Vector3(),
      rotation: new THREE.Euler(),
    }));
  }

  reset() {
    for (const item of this.items) item.life = 0;
    this.write();
  }

  free() {
    return this.items.find((item) => item.life <= 0) || null;
  }

  // A free item with every optional field back at its default; null when the pool is full.
  spawn() {
    const item = this.free();
    if (item) Object.assign(item, FRESH);
    return item;
  }

  get activeCount() {
    return this.items.filter((item) => item.life > 0).length;
  }

  // scroll: world speed while playing, so sparks drift with the course.
  update(dt, scroll, kill) {
    for (const item of this.items) {
      if (item.life <= 0) continue;
      item.life = kill ? 0 : item.life - dt;
      item.position.addScaledVector(item.velocity, dt);
      item.position.z += scroll * dt;
      item.velocity.y += (item.gravity ?? (item.smoke ? 0.7 : -8)) * dt;
      if (item.drag) item.velocity.multiplyScalar(Math.max(0, 1 - item.drag * dt));
      if (item.length) continue;
      item.rotation.x += dt * 2;
      item.rotation.z += dt * 3;
    }
    this.write();
  }

  write() {
    let sparks = 0;
    let smoke = 0;
    for (const item of this.items) {
      if (item.life <= 0) continue;
      const age = 1 - Math.max(0, item.life / item.total);
      transform.position.copy(item.position);
      if (item.length) {
        transform.rotation.set(0, 0, 0);
        transform.scale.set(item.size, item.size, item.length * (1 - age * 0.6));
      } else {
        const size =
          item.size * (item.smoke ? 1 + age * 1.7 : 1 - age * 0.7);
        transform.rotation.copy(item.rotation);
        transform.scale.set(size, size, item.stretch ? size * 3 : size);
      }
      transform.updateMatrix();
      if (item.smoke) {
        this.smoke.setMatrixAt(smoke++, transform.matrix);
        continue;
      }
      this.sparks.setMatrixAt(sparks, transform.matrix);
      this.sparks.setColorAt(sparks++, item.tint || SPARK_COLORS[item.color]);
    }
    this.sparks.count = sparks;
    this.smoke.count = smoke;
    this.sparks.instanceMatrix.needsUpdate = true;
    this.sparks.instanceColor.needsUpdate = true;
    this.smoke.instanceMatrix.needsUpdate = true;
  }
}
