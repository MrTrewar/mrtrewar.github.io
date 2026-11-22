// Rain over Neon District (phase 5 part 2): one transparent plane in the overlay with a tiled
// streak texture that steps down in whole texels ten times a second, so it never smears between
// pixels. Off with reduced motion (standing streaks would only read as noise).
import * as THREE from "three";

import { NEON } from "../palettes.mjs";
import { snapToGrid } from "../pixel-grid.mjs";
import { steppedTime } from "../sway-material.mjs";

const TEXELS = 64;
const STREAKS = 12;
const FALL = Object.freeze({ down: 7, side: 1 });
const SIZE = Object.freeze({ width: 120, height: 60 });

// Streaks of 4 texels with a one-texel kink, placed by a fixed scatter.
function rainTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = TEXELS;
  const context = canvas.getContext("2d");
  context.fillStyle = NEON.rain;
  for (let index = 0; index < STREAKS; index++) {
    const x = (index * 37) % TEXELS;
    const y = (index * 23 + (index % 3) * 11) % TEXELS;
    context.fillRect(x, y, 1, 2);
    context.fillRect((x + 1) % TEXELS, y + 2, 1, 2);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = texture.minFilter = THREE.NearestFilter;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.generateMipmaps = false;
  texture.repeat.set((SIZE.width * 16) / TEXELS, (SIZE.height * 16) / TEXELS);
  return texture;
}

export class NeonRain {
  constructor(root, { reducedMotion = false } = {}) {
    this.texture = rainTexture();
    this.mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(SIZE.width, SIZE.height).rotateY(Math.PI / 2),
      new THREE.MeshBasicMaterial({
        map: this.texture,
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
        fog: false,
      }),
    );
    this.mesh.position.x = 5;
    this.mesh.frustumCulled = false;
    this.mesh.visible = !reducedMotion;
    root.add(this.mesh);
  }

  setReducedMotion(value) {
    this.mesh.visible = !value;
  }

  get falling() {
    return this.mesh.visible;
  }

  update(distance, time, camera) {
    if (!this.mesh.visible) return;
    const step = Math.round(steppedTime(time) * 10);
    this.mesh.position.set(5, snapToGrid(camera.y), snapToGrid(camera.z));
    // Whole texels: the streaks fall and drift a little against the ride.
    this.texture.offset.set(
      (Math.round((distance - camera.z) * 16 * 1.2) + step * FALL.side) / TEXELS,
      (step * FALL.down) / TEXELS,
    );
  }
}
