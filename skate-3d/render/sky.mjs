// Sky as horizontal colour bands with a 2-pixel checker between neighbours (spec 6.1, step 1).
// The texture has the game resolution, so every texel is exactly one game pixel.
import * as THREE from "three";

const BLEND_ROWS = 2;

// Band heights as shares of the screen from top to horizon; the last band runs to the bottom.
export function skyBands(colors, height, shares) {
  const rows = [];
  let start = 0;
  colors.forEach((color, index) => {
    const end =
      index === colors.length - 1
        ? height
        : Math.round(start + shares[index] * height);
    rows.push({ color, start, end });
    start = end;
  });
  return rows;
}

export function skyTexture(
  colors,
  width,
  height,
  // The horizon band starts at about 40 % of the height, right where the far plane ends.
  shares = [0.12, 0.09, 0.09, 0.1, 0.6],
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  const bands = skyBands(colors, height, shares);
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
