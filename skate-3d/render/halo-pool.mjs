// Light halos (mushroom glow, fireflies) as one additive InstancedMesh: one draw call for all
// of them (spec section 7, item 7). The texture is a 16-texel disc with a dithered rim, so the
// halo stays on the pixel grid instead of smearing like a bloom pass.
import * as THREE from "three";

const TEXELS = 16;
const CORE = 0.45;
const RIM = 0.8;
const CORE_ALPHA = 0.32;
const RIM_ALPHA = 0.18;

export function haloAlpha(x, y) {
  const center = (TEXELS - 1) / 2;
  const distance = Math.hypot(x - center, y - center) / (TEXELS / 2);
  if (distance < CORE) return CORE_ALPHA;
  if (distance < RIM && (x + y) % 2 === 0) return RIM_ALPHA;
  return 0;
}

function haloTexture() {
  const pixels = new Uint8Array(TEXELS * TEXELS * 4);
  for (let y = 0; y < TEXELS; y++)
    for (let x = 0; x < TEXELS; x++) {
      const index = (y * TEXELS + x) * 4;
      pixels.fill(255, index, index + 3);
      pixels[index + 3] = Math.round(haloAlpha(x, y) * 255);
    }
  const texture = new THREE.DataTexture(pixels, TEXELS, TEXELS);
  texture.magFilter = texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}

const transform = new THREE.Object3D();
const tint = new THREE.Color();

export class HaloPool {
  constructor(parent, capacity) {
    const geometry = new THREE.PlaneGeometry(1, 1);
    geometry.rotateY(Math.PI / 2);
    this.mesh = new THREE.InstancedMesh(
      geometry,
      new THREE.MeshBasicMaterial({
        map: haloTexture(),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      }),
      capacity,
    );
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.setColorAt(0, tint.set("#ffffff"));
    this.mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    this.capacity = capacity;
    this.count = 0;
    parent.add(this.mesh);
  }

  begin() {
    this.count = 0;
  }

  // depth: x of the halo plane; y, z: centre; size: diameter in world units.
  push(depth, y, z, size, color) {
    if (this.count >= this.capacity) return;
    transform.position.set(depth, y, z);
    transform.scale.setScalar(size);
    transform.updateMatrix();
    this.mesh.setMatrixAt(this.count, transform.matrix);
    this.mesh.setColorAt(this.count, tint.set(color));
    this.count++;
  }

  end() {
    this.mesh.count = this.count;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.instanceColor.needsUpdate = true;
  }
}
