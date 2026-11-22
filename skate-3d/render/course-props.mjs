// Course props of phase 5 (spec 4.1) in every world, as boxes of one instanced pool: beats
// (diamonds on the ideal arc), the cassette, track posts with a sign of what comes next, low
// obstacles and the stage gate. The jungle tones are final; Neon and Dunes get their colours
// here as placeholders until part 2 of phase 5 draws their own forms.
import { TiledPool } from "./tiled-pool.mjs";
import { JUNGLE } from "./palettes.mjs";

const PX = 1 / 16;
const CAPACITY = 360;
const BOB = Object.freeze({ rate: 4, height: 2 * PX });
const TONES = Object.freeze([
  Object.freeze({
    stone: "#9b8456",
    moss: "#b6e36a",
    beat: "#ffd76a",
    tape: "#ff8e29",
    label: "#f0dc9a",
    dark: "#1a1024",
    wood: "#6d5d3e",
    sign: "#f0dc9a",
    icon: "#33291c",
    glow: "#b9a2ff",
  }),
  Object.freeze({
    stone: "#34465b",
    moss: "#6fece8",
    beat: "#6fece8",
    tape: "#ff749d",
    label: "#ffc767",
    dark: "#080e20",
    wood: "#2b3a4b",
    sign: "#101626",
    icon: "#ffc767",
    glow: "#ff749d",
  }),
  Object.freeze({
    stone: "#b58b59",
    moss: "#347f81",
    beat: "#ffda87",
    tape: "#3fb6a8",
    label: "#ffe196",
    dark: "#3d3935",
    wood: "#a77c49",
    sign: "#e3bd68",
    icon: "#246978",
    glow: "#ffda87",
  }),
]);

const box = (x, y, z, size, color, tilt = 0) => ({
  x,
  y,
  z,
  size,
  color,
  tilt,
  origin: [0, 0],
});

function beatParts(tones) {
  return [
    box(0.3, 0, 0, [0.1, 0.42, 0.42], tones.beat, Math.PI / 4),
    box(0.36, 0, 0, [0.06, 0.16, 0.16], "#ffffff", Math.PI / 4),
  ];
}

function cassetteParts(tones) {
  return [
    box(0.3, 0, 0, [0.12, 0.75, 1.15], tones.tape),
    box(0.37, 0.16, 0, [0.04, 0.24, 0.85], tones.label),
    box(0.37, -0.12, 0, [0.04, 0.26, 0.6], tones.dark),
    ...[-0.17, 0.17].map((z) =>
      box(0.39, -0.12, z, [0.04, 0.14, 0.14], tones.label),
    ),
  ];
}

// Sign icons on the post plate (centre at height 1.75, forward is -z).
const ICONS = Object.freeze({
  kicker: (t) =>
    [0.12, 0.24, 0.36].map((h, i) =>
      box(-1.03, 1.55 + h / 2, 0.15 - i * 0.15, [0.04, h, 0.13], t.icon),
    ),
  mushroom: (t) => [
    box(-1.03, 1.88, 0, [0.04, 0.18, 0.5], t.glow),
    box(-1.03, 1.66, 0, [0.04, 0.26, 0.14], t.icon),
  ],
  "!": (t) => [
    box(-1.03, 1.84, 0, [0.04, 0.32, 0.1], t.icon),
    box(-1.03, 1.57, 0, [0.04, 0.09, 0.1], t.icon),
  ],
  up: (t) => [
    box(-1.03, 1.68, 0, [0.04, 0.36, 0.08], t.icon),
    ...[-1, 1].map((s) =>
      box(-1.03, 1.85, s * 0.08, [0.04, 0.07, 0.22], t.icon, s * 0.8),
    ),
  ],
});

function postParts(tones, sign) {
  return [
    box(-1.1, 0.75, 0, [0.12, 1.5, 0.12], tones.wood),
    box(-1.08, 1.75, 0, [0.06, 0.66, 0.66], tones.sign),
    ...(ICONS[sign]?.(tones) ?? []),
  ];
}

function blockParts(tones, { length, height }) {
  return [
    box(0, height / 2, 0, [1.4, height, length], tones.stone),
    box(0.02, height - PX, 0, [1.44, 2 * PX, length + 0.04], tones.moss),
    box(0.72, height * 0.4, 0, [0.02, 2 * PX, length * 0.6], tones.dark),
  ];
}

// The stage gate: two pillars behind the deck, a lintel with three glowing glyphs, moss and a
// hanging vine; the rider passes in front of it right at the stage boundary.
function gateParts(tones) {
  const pillars = [-2.2, 2.2].flatMap((z) => [
    box(-1.6, 2.5, z, [0.7, 5, 0.7], tones.stone),
    box(-1.22, 0.2, z, [0.06, 2 * PX, 0.74], tones.moss),
    box(-1.22, 4.6, z, [0.06, 0.3, 0.74], tones.moss),
  ]);
  const glyphs = [-0.9, 0, 0.9].map((z) =>
    box(-1.18, 5.25, z, [0.05, 0.32, 0.32], tones.glow),
  );
  return [
    ...pillars,
    box(-1.6, 5.25, 0, [0.8, 0.7, 5.6], tones.stone),
    box(-1.19, 5.62, 0, [0.06, 2 * PX, 5.6], tones.moss),
    ...glyphs,
    box(-1.17, 4.4, 1.4, [0.03, 1.1, 2 * PX], tones.moss),
  ];
}

const PICKUPS = new Set(["beat", "cassette"]);

function partsOf(prop, tones) {
  if (prop.type === "beat") return beatParts(tones);
  if (prop.type === "cassette") return cassetteParts(tones);
  if (prop.type === "post") return postParts(tones, prop.sign);
  if (prop.type === "block") return blockParts(tones, prop);
  if (prop.type === "gate") return gateParts(tones);
  return [];
}

export class CourseProps {
  constructor(parent) {
    this.pool = new TiledPool(parent, "solid", JUNGLE.tiles.solid, CAPACITY);
    this.cache = new Map();
    this.shown = 0;
  }

  // props: run.props; scroll: snapped distance; world: index of the active world.
  sync(props, scroll, time, world) {
    const tones = TONES[world] ?? TONES[0];
    this.pool.begin();
    this.shown = 0;
    const live = new Set();
    for (const prop of props) {
      if (PICKUPS.has(prop.type) && prop.taken) continue;
      const key = `${world}:${prop.type}:${prop.at}`;
      live.add(key);
      if (!this.cache.has(key)) this.cache.set(key, partsOf(prop, tones));
      const bob = PICKUPS.has(prop.type)
        ? Math.round((Math.sin(time * BOB.rate + prop.at) * BOB.height) / PX) * PX
        : 0;
      for (const part of this.cache.get(key))
        this.pool.push(part, prop.y + bob, scroll - prop.at);
      this.shown += 1;
    }
    this.pool.end();
    for (const key of this.cache.keys())
      if (!live.has(key)) this.cache.delete(key);
  }

  clear() {
    this.sync([], 0, 0, 0);
  }
}
