// Hand-drawn 16×16 tiles as tone indices: 0 light, 1 body, 2 dark. One tile = one world unit.
export const TILE_SIZE = 16;
const LIGHT = 0;
const BODY = 1;
const DARK = 2;

// Running-bond stone blocks, 16×7 texels with mortar lines and a lit top row.
function stone(x, y) {
  const course = y < 8 ? 0 : 1;
  const row = y % 8;
  const joint = course === 0 ? 15 : 7;
  if (row === 7 || x === joint) return DARK;
  if (row === 0) return LIGHT;
  if ((x === 4 && y === 3) || (x === 12 && y === 11)) return DARK;
  return BODY;
}

// Upright boards, 8 texels wide, with nail heads near both ends.
function planks(x, y) {
  const column = x % 8;
  if (column === 7) return DARK;
  if (column === 0) return LIGHT;
  if (column === 2 && (y === 2 || y === 13)) return DARK;
  return BODY;
}

// Heavy support blocks: wide courses, only the joints break the dark body.
function support(x, y) {
  const row = y % 8;
  const joint = y < 8 ? 15 : 7;
  if (row === 7 || x === joint) return DARK;
  if (row === 0 && x % 4 === 1) return LIGHT;
  return BODY;
}

// Riveted strip for rail bodies and posts.
function metal(x, y) {
  if (y === 0) return LIGHT;
  if (y === 15) return DARK;
  if (y === 8 && (x === 4 || x === 12)) return DARK;
  return BODY;
}

// Falling water: light streaks of different lengths over a mid body, dark gaps between.
function falls(x, y) {
  if (x % 4 === 0 && (y + x * 3) % 8 < 5) return LIGHT;
  if (x % 4 === 2) return DARK;
  return BODY;
}

// River surface: short horizontal ripples, offset between the two rows.
function water(x, y) {
  if ((y === 3 && x % 8 < 4) || (y === 11 && (x + 4) % 8 < 4)) return LIGHT;
  if (y === 7 && x % 8 === 6) return DARK;
  return BODY;
}

const solid = () => LIGHT;

// Neon roof plate (phase 5 part 2): 16×16 steel plates with a lit top row, seams and four rivets,
// a short tread line in the middle.
function plate(x, y) {
  if (y === 15 || x === 15) return DARK;
  if (y === 0) return LIGHT;
  if ((x === 2 || x === 12) && (y === 3 || y === 12)) return LIGHT;
  if (y === 8 && x > 4 && x < 11) return DARK;
  return BODY;
}

// Neon grating for rest roofs: upright bars, a lit top row.
function grate(x, y) {
  if (y === 0) return LIGHT;
  if (x % 4 === 3) return DARK;
  if (y === 15) return DARK;
  return BODY;
}

// Dunes sandstone: long courses, few joints, a lit top row and two grains of light sand.
function sandstone(x, y) {
  const row = y % 8;
  const joint = y < 8 ? 11 : 3;
  if (row === 7 || x === joint) return DARK;
  if (row === 0) return LIGHT;
  if ((x === 6 && y === 3) || (x === 13 && y === 12)) return LIGHT;
  return BODY;
}

// Dunes mud brick for rest decks: 8×8 bricks in running bond, lit along their tops.
function brick(x, y) {
  const row = y % 8;
  const column = (x + (y < 8 ? 0 : 4)) % 8;
  if (row === 7 || column === 7) return DARK;
  if (row === 0 && column < 6) return LIGHT;
  return BODY;
}

// Wet street: dark body with short reflection streaks in two rows.
function street(x, y) {
  if ((y === 4 && x % 8 < 5) || (y === 12 && (x + 3) % 8 < 3)) return LIGHT;
  if (y === 8 && x % 4 === 1) return DARK;
  return BODY;
}

// Dune sand: wind ripples, long light crests offset per row.
function sand(x, y) {
  if ((y % 6 === 1 && (x + y) % 16 < 9) || (y % 6 === 4 && (x + y + 8) % 16 < 5)) return LIGHT;
  if (y % 6 === 2 && (x + y) % 16 < 9) return DARK;
  return BODY;
}

export const TILE_PATTERNS = Object.freeze({
  stone,
  planks,
  support,
  metal,
  falls,
  water,
  solid,
  plate,
  grate,
  sandstone,
  brick,
  street,
  sand,
});

export function tilePattern(name) {
  const draw = TILE_PATTERNS[name];
  if (!draw) throw new Error(`Unbekannte Kachel: ${name}`);
  const tones = new Uint8Array(TILE_SIZE * TILE_SIZE);
  for (let y = 0; y < TILE_SIZE; y++)
    for (let x = 0; x < TILE_SIZE; x++) tones[y * TILE_SIZE + x] = draw(x, y);
  return tones;
}
