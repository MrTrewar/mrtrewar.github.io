// Sky as horizontal colour bands with a 2-pixel checker between neighbours (spec 6.1, step 1).
// The texture has the game resolution, so every texel is exactly one game pixel.
import * as THREE from "three";

import { expandPalette, skyBands } from "./sky-bands.mjs";

const BLEND_ROWS = 2;

// keyColors: the five sky colours of the world palette (spec 6.2), top to horizon.
export function skyTexture(keyColors, width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  const bands = skyBands(expandPalette(keyColors), height);
  for (const band of bands) {
    context.fillStyle = band.color;
    context.fillRect(0, band.start, width, band.end - band.start);
  }
  bands.slice(1).forEach((band, index) => {
    const previous = bands[index];
    for (let row = 0; row < BLEND_ROWS; row++) {
      const y = band.start - BLEND_ROWS + row;
      for (let x = row % 2; x < width; x += 2) {
        context.fillStyle = band.color;
        context.fillRect(x, y, 1, 1);
      }
      for (let x = 1 - (row % 2); x < width; x += 2) {
        context.fillStyle = previous.color;
        context.fillRect(x, y + BLEND_ROWS, 1, 1);
      }
    }
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  return texture;
}
