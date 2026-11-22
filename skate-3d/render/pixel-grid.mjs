// Integer pixel grid: k device pixels per game pixel, 16 game pixels per world unit.
// Even game resolutions keep the camera centre on a pixel edge, so world positions that are
// multiples of 1/16 land exactly on pixel boundaries.

export const PIXELS_PER_UNIT = 16;
// Fixed zoom per device (spec section 5): landscape screens show 34 to 46 world units. Only whole
// scales are allowed, so a window offers few widths (1440 CSS px at ratio 1: 45 or 30, at ratio 2:
// 45, 36 or 30). The narrowest width in the range wins: the rider stays as large as possible and
// the course ahead is still in view early enough (lab, phase 3: near edge ≥ 0.8 s at Fire).
export const VIEW_RANGE = Object.freeze({ min: 34, max: 46 });
// Portrait screens, and landscape screens without a whole scale in the range, keep the phase-1
// rule until the handheld layout of phase 4: never wider than 44 units and never wider than the
// pre-relaunch start zoom, the widest such width wins.
export const MAX_UNITS_WIDE = 44;
// sideCameraWidth(aspect, baseSpeed) of commit 76c9a0c.
export const legacyStartWidth = (aspect) => Math.max(28, aspect * 14) * 1.2;
// A jump from the highest rail (4.7 units plus the rider) fits with the camera clamp in scene.mjs.
export const MIN_UNITS_HIGH = 12;
const MAX_SCALE = 12;

const evenFloor = (value) => Math.floor(value / 2) * 2;

function candidatesFor(deviceWidth, deviceHeight) {
  return Array.from({ length: MAX_SCALE }, (_, index) => {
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
}

// Phase-1 rule: widest width within 44 units and the old start zoom.
function fallbackGrid(candidates, aspect) {
  const limit = Math.min(MAX_UNITS_WIDE, legacyStartWidth(aspect));
  const narrowEnough = candidates.filter((grid) => grid.unitsWide <= limit);
  const fitting = narrowEnough.filter(
    (grid) => grid.unitsHigh >= MIN_UNITS_HIGH,
  );
  return fitting[0] || narrowEnough[0] || candidates[candidates.length - 1];
}

export function chooseGrid({ cssWidth, cssHeight, devicePixelRatio = 1 }) {
  const deviceWidth = Math.round(cssWidth * devicePixelRatio);
  const deviceHeight = Math.round(cssHeight * devicePixelRatio);
  const candidates = candidatesFor(deviceWidth, deviceHeight);
  const inRange =
    cssWidth >= cssHeight
      ? candidates.filter(
          (grid) =>
            grid.unitsWide >= VIEW_RANGE.min &&
            grid.unitsWide <= VIEW_RANGE.max &&
            grid.unitsHigh >= MIN_UNITS_HIGH,
        )
      : [];
  // Candidates run from scale 1 (widest) upwards, so the last one in range is the narrowest.
  const best = inRange.at(-1) || fallbackGrid(candidates, cssWidth / cssHeight);
  return { ...best, deviceWidth, deviceHeight };
}

export const snapToGrid = (value) =>
  Math.round(value * PIXELS_PER_UNIT) / PIXELS_PER_UNIT;

// Scroll remainder in game pixels: surfaces are drawn at the snapped scroll (render/entities.mjs),
// the composite pass moves the play layer by what the rounding left out.
export function scrollRemainder(distance = 0) {
  const scroll = distance * PIXELS_PER_UNIT;
  return scroll - Math.round(scroll);
}
