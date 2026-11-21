// Integer pixel grid: k device pixels per game pixel, 16 game pixels per world unit.
// Even game resolutions keep the camera centre on a pixel edge, so world positions that are
// multiples of 1/16 land exactly on pixel boundaries.

export const PIXELS_PER_UNIT = 16;
const MIN_UNITS_HIGH = 16;
const TARGET_UNITS_WIDE = Object.freeze({ landscape: 40, portrait: 30 });
const MAX_SCALE = 12;

const evenFloor = (value) => Math.floor(value / 2) * 2;

export function chooseGrid({ cssWidth, cssHeight, devicePixelRatio = 1 }) {
  const deviceWidth = Math.round(cssWidth * devicePixelRatio);
  const deviceHeight = Math.round(cssHeight * devicePixelRatio);
  const target =
    cssWidth >= cssHeight
      ? TARGET_UNITS_WIDE.landscape
      : TARGET_UNITS_WIDE.portrait;
  const candidates = Array.from({ length: MAX_SCALE }, (_, index) => {
    const scale = index + 1;
    const gameWidth = Math.max(2, evenFloor(deviceWidth / scale));
    const gameHeight = Math.max(2, evenFloor(deviceHeight / scale));
    return {
      scale,
      gameWidth,
      gameHeight,
      unitsWide: gameWidth / PIXELS_PER_UNIT,
      unitsHigh: gameHeight / PIXELS_PER_UNIT,
    };
  });
  const tallEnough = candidates.filter(
    (grid) => grid.unitsHigh >= MIN_UNITS_HIGH,
  );
  if (!tallEnough.length)
    return { ...candidates[0], deviceWidth, deviceHeight };
  const best = tallEnough.reduce((winner, grid) =>
    Math.abs(grid.unitsWide - target) < Math.abs(winner.unitsWide - target)
      ? grid
      : winner,
  );
  return { ...best, deviceWidth, deviceHeight };
}

export const snapToGrid = (value) =>
  Math.round(value * PIXELS_PER_UNIT) / PIXELS_PER_UNIT;
