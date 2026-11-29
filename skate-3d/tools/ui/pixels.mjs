// Pixel helpers of the UI audit (derived from lab-prototypen/ui-audit/lib.cjs): PNG decoding
// without dependencies, WCAG contrast, and the contrast of a text colour over the real pixels
// behind it (taken from a screenshot with every text made transparent).
import zlib from "node:zlib";

function paeth(left, up, upLeft) {
  const estimate = left + up - upLeft;
  const toLeft = Math.abs(estimate - left);
  const toUp = Math.abs(estimate - up);
  const toUpLeft = Math.abs(estimate - upLeft);
  if (toLeft <= toUp && toLeft <= toUpLeft) return left;
  return toUp <= toUpLeft ? up : upLeft;
}

function predictor(filter, left, up, upLeft) {
  if (filter === 1) return left;
  if (filter === 2) return up;
  if (filter === 3) return (left + up) >> 1;
  if (filter === 4) return paeth(left, up, upLeft);
  return 0;
}

// 8-bit RGB or RGBA PNG, as Chrome screenshots are.
export function decodePng(buffer) {
  const chunks = [];
  const header = { width: 0, height: 0, channels: 4 };
  for (let position = 8; position < buffer.length;) {
    const length = buffer.readUInt32BE(position);
    const type = buffer.toString("ascii", position + 4, position + 8);
    const data = buffer.subarray(position + 8, position + 8 + length);
    if (type === "IHDR") {
      header.width = data.readUInt32BE(0);
      header.height = data.readUInt32BE(4);
      header.channels = data[9] === 6 ? 4 : 3;
    } else if (type === "IDAT") chunks.push(data);
    position += 12 + length;
  }
  const { width, height, channels } = header;
  const raw = zlib.inflateSync(Buffer.concat(chunks));
  const stride = width * channels;
  const pixels = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const source = y * (stride + 1) + 1;
    const row = y * stride;
    for (let x = 0; x < stride; x++) {
      const left = x >= channels ? pixels[row + x - channels] : 0;
      const up = y ? pixels[row - stride + x] : 0;
      const upLeft =
        y && x >= channels ? pixels[row - stride + x - channels] : 0;
      pixels[row + x] =
        (raw[source + x] + predictor(filter, left, up, upLeft)) & 255;
    }
  }
  return { width, height, channels, pixels };
}

const channelLight = (value) => {
  const scaled = value / 255;
  return scaled <= 0.04045 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
};
const luminance = ([red, green, blue]) =>
  0.2126 * channelLight(red) +
  0.7152 * channelLight(green) +
  0.0722 * channelLight(blue);

export function contrast(first, second) {
  const [light, dark] = [luminance(first), luminance(second)].sort(
    (a, b) => b - a,
  );
  return (light + 0.05) / (dark + 0.05);
}

const blend = (front, back, alpha) =>
  front.map((value, index) => value * alpha + back[index] * (1 - alpha));

// "rgb(1, 2, 3)" / "rgba(1, 2, 3, 0.5)" / "color(srgb 0.1 0.2 0.3 / 0.5)"
export function parseColor(text) {
  const srgb = text.match(/color\(srgb ([^)]+)\)/);
  if (srgb) {
    const parts = srgb[1].split(/[ /]+/).filter(Boolean).map(Number);
    return {
      rgb: parts.slice(0, 3).map((value) => value * 255),
      alpha: parts[3] ?? 1,
    };
  }
  const match = text.match(/rgba?\(([^)]+)\)/);
  if (!match) return { rgb: [0, 0, 0], alpha: 1 };
  const parts = match[1]
    .split(/[ ,/]+/)
    .filter(Boolean)
    .map(Number);
  return { rgb: parts.slice(0, 3), alpha: parts[3] ?? 1 };
}

// Median contrast of the text colour against every pixel inside the rects (CSS px × scale).
export function contrastOverPixels(image, rects, color, scale = 1) {
  const ratios = [];
  for (const rect of rects) {
    const left = Math.max(0, Math.floor(rect.x * scale));
    const right = Math.min(image.width, Math.ceil((rect.x + rect.w) * scale));
    const top = Math.max(0, Math.floor(rect.y * scale));
    const bottom = Math.min(image.height, Math.ceil((rect.y + rect.h) * scale));
    for (let y = top; y < bottom; y++)
      for (let x = left; x < right; x++) {
        const offset = (y * image.width + x) * image.channels;
        const pixel = [0, 1, 2].map(
          (channel) => image.pixels[offset + channel],
        );
        ratios.push(contrast(blend(color.rgb, pixel, color.alpha), pixel));
      }
  }
  if (!ratios.length) return null;
  ratios.sort((a, b) => a - b);
  return ratios[Math.floor(ratios.length / 2)];
}
