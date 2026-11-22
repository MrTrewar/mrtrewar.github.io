// Pixel grid and play field of the angel section (spec 16.3). The section has its own whole
// scale: the largest one that still shows 24 units of height and 18 of width, so a phone held
// sideways keeps room to dodge. In landscape the field is a column in the middle of the view.
import { FIELD } from "./constants.mjs";

const PIXELS_PER_UNIT = 16;
const MAX_SCALE = 12;

const evenFloor = (value) => Math.floor(value / 2) * 2;

export function chooseAngelGrid({ deviceWidth, deviceHeight }) {
  const grids = [];
  for (let scale = 1; scale <= MAX_SCALE; scale++) {
    const gameWidth = Math.max(2, evenFloor(deviceWidth / scale));
    const gameHeight = Math.max(2, evenFloor(deviceHeight / scale));
    grids.push({
      scale,
      gameWidth,
      gameHeight,
      unitsWide: gameWidth / PIXELS_PER_UNIT,
      unitsHigh: gameHeight / PIXELS_PER_UNIT,
      deviceWidth,
      deviceHeight,
    });
  }
  const fitting = grids.filter(
    (grid) =>
      grid.unitsHigh >= FIELD.minHeight && grid.unitsWide >= FIELD.minWidth,
  );
  return fitting.at(-1) || grids[0];
}

// The field fills the view height; its width is the view width, at most 0.8 × the height.
export function fieldForGrid(grid) {
  const height = grid.unitsHigh;
  const width = Math.min(grid.unitsWide, height * FIELD.columnRatio);
  return { width, height };
}

// Speeds grow with the field height, so an enemy needs about as long to cross every field.
export const fieldScale = (height) => height / FIELD.referenceHeight;
