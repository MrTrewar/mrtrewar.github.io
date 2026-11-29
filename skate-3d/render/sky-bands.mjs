// Sky band layout (spec 6.1, step 1: 8 to 10 bands). The palette gives five key colours from
// the top to the horizon; a mixed band between each pair makes nine bands.
const hexToRgb = (hex) => [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16));
const rgbToHex = (rgb) => `#${rgb.map((channel) => Math.round(channel).toString(16).padStart(2, "0")).join("")}`;

export function mixColors(from, to, share) {
  const start = hexToRgb(from);
  const end = hexToRgb(to);
  return rgbToHex(start.map((channel, index) => channel + (end[index] - channel) * share));
}

export function expandPalette(keys) {
  return keys.flatMap((color, index) =>
    index === keys.length - 1 ? [color] : [color, mixColors(color, keys[index + 1], 0.5)],
  );
}

// Shares of the screen height from the top; the horizon band (last) starts at 40 % and runs on.
export const SKY_SHARES = Object.freeze([0.07, 0.06, 0.05, 0.045, 0.045, 0.045, 0.04, 0.045]);

export function skyBands(colors, height, shares = SKY_SHARES) {
  // Cumulative shares, rounded once per edge, so rounding never drifts.
  const edges = [0];
  for (const share of shares.slice(0, colors.length - 1)) edges.push(edges.at(-1) + share);
  return colors.map((color, index) => ({
    color,
    start: Math.round(edges[index] * height),
    end: index === colors.length - 1 ? height : Math.round(edges[index + 1] * height),
  }));
}
