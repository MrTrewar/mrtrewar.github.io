// One InstancedMesh per shape for the angel section (spec 7.7): a set keeps the meshes of many
// kinds, fills them every frame and hides the ones without instances (no draw call). Same axes
// as the side camera: the camera looks from +x, screen right is −z, up is +y.
import * as THREE from "three";

import { snapToGrid } from "./pixel-grid.mjs";

const transform = new THREE.Object3D();
// Everything of the section is cut at the field's side edges (crossers enter from outside, beams
// and warning lines run to the edge): the shader drops fragments with |world z| > half the field
// width (screen x = −z). A shader patch, not clipping planes, so the precompile covers it.
const FIELD_HALF = { value: 10 };

export function setFieldClip(width) {
  FIELD_HALF.value = width / 2;
}

function clipToField(shader) {
  shader.uniforms.fieldHalf = FIELD_HALF;
  shader.vertexShader = shader.vertexShader
    .replace("void main() {", "varying float vFieldZ;\nvoid main() {")
    .replace(
      "#include <project_vertex>",
      "#include <project_vertex>\n  vFieldZ = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).z;",
    );
  shader.fragmentShader = shader.fragmentShader.replace(
    "void main() {",
    "uniform float fieldHalf;\nvarying float vFieldZ;\nvoid main() {\n  if (abs(vFieldZ) > fieldHalf) discard;",
  );
}

// options: { transparent, opacity } for warning fills (no depth write, so no outline).
export function instanced(scene, geometry, capacity, options = {}) {
  const material = new THREE.MeshBasicMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    fog: false,
    transparent: Boolean(options.transparent),
    opacity: options.opacity ?? 1,
    depthWrite: !options.transparent,
  });
  material.onBeforeCompile = clipToField;
  const mesh = new THREE.InstancedMesh(geometry, material, capacity);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.count = 0;
  mesh.visible = false;
  scene.add(mesh);
  return mesh;
}

// Field point (x, y) on whole game pixels. tilt: counter-clockwise on screen (radians);
// width/height: scale along the screen axes; flip mirrors left and right.
export function place(mesh, index, x, y, depth, look = {}) {
  const { tilt = 0, width = 1, height = 1, flip = false } = look;
  transform.position.set(depth, snapToGrid(y), -snapToGrid(x));
  transform.rotation.set(tilt, 0, 0);
  transform.scale.set(1, height, flip ? -width : width);
  transform.updateMatrix();
  mesh.setMatrixAt(index, transform.matrix);
}

export class InstanceSet {
  // shapes: { kind: geometry }; depth: { kind: depth } (default 0).
  constructor(scene, shapes, capacity, depth = {}, options = {}) {
    this.capacity = capacity;
    this.depth = depth;
    this.meshes = Object.fromEntries(
      Object.entries(shapes).map(([kind, geometry]) => [
        kind,
        instanced(scene, geometry, capacity, options),
      ]),
    );
    this.counts = {};
  }

  begin() {
    for (const kind of Object.keys(this.meshes)) this.counts[kind] = 0;
  }

  add(kind, x, y, look) {
    const mesh = this.meshes[kind];
    if (!mesh || this.counts[kind] >= this.capacity) return;
    place(mesh, this.counts[kind]++, x, y, this.depth[kind] ?? 0, look);
  }

  end() {
    for (const [kind, mesh] of Object.entries(this.meshes)) {
      mesh.count = this.counts[kind];
      mesh.visible = mesh.count > 0;
      mesh.instanceMatrix.needsUpdate = true;
    }
  }

  get drawn() {
    return Object.values(this.meshes).filter((mesh) => mesh.visible).length;
  }

  reset() {
    this.begin();
    this.end();
  }
}
