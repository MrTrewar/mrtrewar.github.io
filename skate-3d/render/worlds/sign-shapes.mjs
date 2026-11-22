// Neon signs as flat shapes (phase 5 part 2): a dark board with a tube border and the text in the
// pixel font (render/pixel-font.mjs), lit font pixels merged into runs per row so a sign costs a
// few dozen triangles. Positions are screen units (x to the right, y up), one font pixel is
// `scale` game pixels.
import { drawText, textSize } from "../pixel-font.mjs";

const PX = 1 / 16;
const BOARD = "#0b0f26";
const PAD = 2;

// Rows of lit font pixels → [x, y, length] runs.
function runs(text, vertical) {
  const rows = new Map();
  drawText(text, (x, y) => {
    if (!rows.has(y)) rows.set(y, []);
    rows.get(y).push(x);
  }, vertical);
  const merged = [];
  for (const [y, xs] of rows) {
    const sorted = [...xs].sort((a, b) => a - b);
    let start = sorted[0];
    let previous = start;
    for (const x of [...sorted.slice(1), Infinity]) {
      if (x === previous + 1) {
        previous = x;
        continue;
      }
      merged.push([start, y, previous - start + 1]);
      start = previous = x;
    }
  }
  return merged;
}

// Size of a sign board in units (text plus padding and the border).
export function signSize(text, { scale = 1, vertical = false } = {}) {
  const box = textSize(text, vertical);
  return {
    width: (box.width + PAD * 2 + 2) * scale * PX,
    height: (box.height + PAD * 2 + 2) * scale * PX,
  };
}

// Draws the board with its top left corner at (left, top); returns the board centre (for a halo).
export function addSign(shapes, text, left, top, color, { scale = 1, vertical = false } = {}) {
  const unit = scale * PX;
  const { width, height } = signSize(text, { scale, vertical });
  shapes.rect(left, top - height, width, height, BOARD);
  // Tube border, one font pixel wide.
  shapes.rect(left, top - unit, width, unit, color);
  shapes.rect(left, top - height, width, unit, color);
  shapes.rect(left, top - height, unit, height, color);
  shapes.rect(left + width - unit, top - height, unit, height, color);
  const inset = (PAD + 1) * unit;
  for (const [x, y, length] of runs(text, vertical))
    shapes.rect(left + inset + x * unit, top - inset - (y + 1) * unit, length * unit, unit, color);
  return { x: left + width / 2, y: top - height / 2, width, height };
}

// The sign's light on the wet street right under the ground line: broken rows that narrow
// downwards, every other row shifted by a pixel.
export function addReflection(shapes, sign, groundY, color, rows = 8) {
  for (let row = 0; row < rows; row++) {
    const y = groundY - 3 * PX - row * 3 * PX;
    const shrink = row * 2 * PX;
    shapes.rect(sign.x - sign.width / 2 + shrink + (row % 2) * PX, y, Math.max(PX, sign.width - 2 * shrink), PX, color);
  }
}
