// Course props in the forms of Neon District and Pharaoh Dunes (phase 5 part 2, spec 4.1). Same
// reading as in the jungle (render/course-props.mjs): a track post shows what comes next on a
// plate at the same height, the low obstacle has a bright top line, the stage gate stands
// behind the deck. Neon: a street sign on a pole, an air-conditioning unit, a steel gate with
// neon tubes. Dunes: an obelisk with a plate, a scarab statue on a plinth, a pylon gate with a
// sun disc.
const PX = 1 / 16;

export const box = (x, y, z, size, color, tilt = 0) => ({
  x,
  y,
  z,
  size,
  color,
  tilt,
  origin: [0, 0],
});

// Sign plate of every post: centre at height 1.75, 0.66 wide (icons of course-props.mjs fit it).
const plate = (tones) => box(-1.08, 1.75, 0, [0.06, 0.66, 0.66], tones.sign);

function neonPost(tones) {
  return [
    box(-1.1, 0.75, 0, [0.1, 1.5, 0.1], tones.wood),
    box(-1.1, 1.75, 0, [0.08, 0.8, 0.8], tones.dark),
    // Tube frame around the plate.
    ...[-1, 1].map((side) =>
      box(-1.06, 1.75 + side * 0.37, 0, [0.04, 2 * PX, 0.8], tones.glow),
    ),
    ...[-1, 1].map((side) =>
      box(-1.06, 1.75, side * 0.37, [0.04, 0.8, 2 * PX], tones.glow),
    ),
    plate(tones),
  ];
}

function dunesPost(tones) {
  return [
    box(-1.15, 0.95, 0, [0.4, 1.9, 0.4], tones.wood),
    box(-1.15, 2.05, 0, [0.3, 0.3, 0.3], tones.wood, Math.PI / 4),
    box(-1.08, 1.75, 0, [0.06, 0.74, 0.74], tones.label),
    plate(tones),
  ];
}

// Air-conditioning unit: steel box, grille slats, a fan disc, cyan top line.
function neonBlock(tones, { length, height }) {
  const slats = [0.25, 0.45, 0.65].map((share) =>
    box(
      0.72,
      height * share,
      length * 0.2,
      [0.02, PX, length * 0.45],
      tones.dark,
    ),
  );
  return [
    box(0, height / 2, 0, [1.4, height, length], tones.stone),
    box(0.02, height - PX, 0, [1.44, 2 * PX, length + 0.04], tones.moss),
    ...slats,
    box(
      0.72,
      height * 0.45,
      -length * 0.25,
      [0.02, height * 0.6, height * 0.6],
      tones.dark,
    ),
    box(
      0.73,
      height * 0.45,
      -length * 0.25,
      [0.02, 2 * PX, height * 0.5],
      tones.wood,
    ),
  ];
}

// Scarab statue: plinth with a turquoise top line, a domed back in steps, head and legs.
function dunesBlock(tones, { length, height }) {
  const plinth = height * 0.45;
  const back = [0, 1, 2].map((step) =>
    box(
      0,
      plinth + ((step + 0.5) * (height - plinth)) / 3,
      0,
      [1.2, (height - plinth) / 3, length * (0.8 - step * 0.2)],
      tones.wood,
    ),
  );
  return [
    box(0, plinth / 2, 0, [1.4, plinth, length], tones.stone),
    box(0.02, plinth - PX, 0, [1.44, 2 * PX, length + 0.04], tones.moss),
    ...back,
    box(0, plinth + 0.15, -length * 0.45, [0.9, 0.3, 0.3], tones.wood),
    box(
      0.62,
      plinth + (height - plinth) / 2,
      0,
      [0.02, PX * 2, length * 0.5],
      tones.icon,
    ),
    box(0.02, height - PX, 0, [1.24, 2 * PX, length * 0.36], tones.moss),
  ];
}

function neonGate(tones) {
  const pillars = [-2.2, 2.2].flatMap((z) => [
    box(-1.6, 2.5, z, [0.5, 5, 0.5], tones.stone),
    box(-1.32, 2.5, z, [0.04, 4.6, 2 * PX], tones.moss),
  ]);
  return [
    ...pillars,
    box(-1.6, 5.25, 0, [0.6, 0.6, 5.2], tones.stone),
    box(-1.28, 5.25, 0, [0.04, 0.4, 4.4], tones.dark),
    box(-1.26, 5.42, 0, [0.04, 2 * PX, 4.2], tones.glow),
    box(-1.26, 5.08, 0, [0.04, 2 * PX, 4.2], tones.moss),
  ];
}

function dunesGate(tones) {
  // Pylons narrow upwards: three stacked boxes each.
  const pylons = [-2.3, 2.3].flatMap((z) =>
    [0, 1, 2].map((tier) =>
      box(
        -1.6,
        0.85 + tier * 1.7,
        z,
        [0.8, 1.7, 1.2 - tier * 0.2],
        tones.stone,
      ),
    ),
  );
  const disc = [
    [0.25, 0.3],
    [0.15, 0.5],
    [0, 0.56],
    [-0.15, 0.5],
    [-0.25, 0.3],
  ].map(([y, width]) =>
    box(-1.17, 5.55 + y, 0, [0.05, 0.12, width], tones.beat),
  );
  return [
    ...pylons,
    box(-1.6, 5.25, 0, [0.9, 0.6, 6], tones.stone),
    box(-1.19, 4.98, 0, [0.06, 2 * PX, 6], tones.moss),
    box(-1.19, 5.25, 0, [0.04, 2 * PX, 5.6], tones.icon),
    ...disc,
    ...[-1, 1].map((side) =>
      box(-1.17, 5.55, side * 0.5, [0.04, 2 * PX, 0.45], tones.moss),
    ),
  ];
}

// Forms per world index; the jungle keeps the forms of course-props.mjs (null).
export const PROP_FORMS = Object.freeze([
  null,
  Object.freeze({ post: neonPost, block: neonBlock, gate: neonGate }),
  Object.freeze({ post: dunesPost, block: dunesBlock, gate: dunesGate }),
]);
