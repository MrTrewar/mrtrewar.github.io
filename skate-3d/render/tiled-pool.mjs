// One InstancedMesh per tile pattern. Texture coordinates come from the box size and a
// per-instance origin, so tiles keep 16 texels per world unit and stick to their surface
// while it scrolls.
import * as THREE from "three";

import { TILE_SIZE, tilePattern } from "./tile-patterns.mjs";

const textures = new Map();

export function tileTexture(pattern, tones) {
  const key = pattern + tones.join();
  if (textures.has(key)) return textures.get(key);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = TILE_SIZE;
  const context = canvas.getContext("2d");
  const pixels = tilePattern(pattern);
  pixels.forEach((tone, index) => {
    context.fillStyle = tones[tone];
    context.fillRect(index % TILE_SIZE, Math.floor(index / TILE_SIZE), 1, 1);
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = texture.minFilter = THREE.NearestFilter;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.generateMipmaps = false;
  textures.set(key, texture);
  return texture;
}

function tiledMaterial(texture) {
  const material = new THREE.MeshBasicMaterial({ map: texture, fog: false });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nattribute vec2 tileOrigin;",
      )
      .replace(
        "#include <uv_vertex>",
        `#include <uv_vertex>
#ifdef USE_MAP
  vec3 boxScale = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
  vMapUv = vec2(-position.z * boxScale.z, position.y * boxScale.y) + tileOrigin;
#endif`,
      );
  };
  material.customProgramCacheKey = () => "tiled-pool";
  return material;
}

const transform = new THREE.Object3D();
const tint = new THREE.Color();

export class TiledPool {
  constructor(parent, pattern, tones, capacity) {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    this.origins = new THREE.InstancedBufferAttribute(
      new Float32Array(capacity * 2),
      2,
    );
    this.origins.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute("tileOrigin", this.origins);
    this.mesh = new THREE.InstancedMesh(
      geometry,
      tiledMaterial(tileTexture(pattern, tones)),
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

  // part: { x, y, z, size: [x, y, z], color?, origin: [u, v], tilt? } in world units; tilt turns
  // the box about x (positive raises its -z end: a kicker or a slope seen from the side).
  // color: a THREE.Color or a hex string; `color` overrides it (a pulsing glow).
  push(part, offsetY, offsetZ, color = null) {
    if (this.count >= this.capacity) return;
    transform.position.set(part.x, part.y + offsetY, part.z + offsetZ);
    transform.rotation.set(part.tilt ?? 0, 0, 0);
    transform.scale.set(...part.size);
    transform.updateMatrix();
    this.mesh.setMatrixAt(this.count, transform.matrix);
    this.mesh.setColorAt(this.count, tint.set(color || part.color || "#ffffff"));
    this.origins.setXY(this.count, part.origin[0], part.origin[1]);
    this.count++;
  }

  end() {
    this.mesh.count = this.count;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.instanceColor.needsUpdate = true;
    this.origins.needsUpdate = true;
  }
}
