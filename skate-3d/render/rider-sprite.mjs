// The rider as a run-time sprite (spec section 7.5): figure and board are drawn into a fixed target
// of 96×96 texels, one texel per game pixel, and the composite pass sets it into the frame at a
// whole game pixel. The sprite's own outline is added there, from this target's alpha.
import * as THREE from "three";

import { PIXELS_PER_UNIT } from "./pixel-grid.mjs";

export const SPRITE_TEXELS = 96;
// The rider's feet (board contact) sit at this texel: centred, with room below for flips.
export const ANCHOR_TEXEL = Object.freeze([48, 20]);
const UNITS = SPRITE_TEXELS / PIXELS_PER_UNIT;
const CAMERA_DISTANCE = 20;

export class RiderSprite {
  constructor() {
    this.target = new THREE.WebGLRenderTarget(SPRITE_TEXELS, SPRITE_TEXELS, {
      type: THREE.HalfFloatType,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      generateMipmaps: false,
    });
    const below = ANCHOR_TEXEL[1] / PIXELS_PER_UNIT;
    const left = ANCHOR_TEXEL[0] / PIXELS_PER_UNIT;
    // Same view direction as the side camera: from +x, screen right is -z.
    this.camera = new THREE.OrthographicCamera(
      -left,
      UNITS - left,
      UNITS - below,
      -below,
      0.1,
      CAMERA_DISTANCE * 2,
    );
    this.camera.position.set(CAMERA_DISTANCE, 0, 0);
    this.camera.lookAt(0, 0, 0);
    this.drawCalls = 0;
  }

  render(renderer, scene) {
    const before = renderer.info.render.calls;
    renderer.setRenderTarget(this.target);
    renderer.setClearColor(0x000000, 0);
    renderer.clear(true, true, true);
    renderer.render(scene, this.camera);
    renderer.setRenderTarget(null);
    this.drawCalls = renderer.info.render.calls - before;
  }

  // Bounding box of the drawn texels (QA only; reads the target back).
  measure(renderer) {
    const pixels = new Uint16Array(SPRITE_TEXELS * SPRITE_TEXELS * 4);
    renderer.readRenderTargetPixels(
      this.target,
      0,
      0,
      SPRITE_TEXELS,
      SPRITE_TEXELS,
      pixels,
    );
    let left = SPRITE_TEXELS;
    let right = -1;
    let bottom = SPRITE_TEXELS;
    let top = -1;
    for (let index = 0; index < SPRITE_TEXELS * SPRITE_TEXELS; index++) {
      if (THREE.DataUtils.fromHalfFloat(pixels[index * 4 + 3]) < 0.5) continue;
      const x = index % SPRITE_TEXELS;
      const y = Math.floor(index / SPRITE_TEXELS);
      left = Math.min(left, x);
      right = Math.max(right, x);
      bottom = Math.min(bottom, y);
      top = Math.max(top, y);
    }
    if (right < 0) return null;
    return {
      left,
      right,
      bottom,
      top,
      width: right - left + 1,
      height: top - bottom + 1,
    };
  }
}
