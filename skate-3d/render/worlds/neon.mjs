// Neon District (rain night, spec 6.2): palette sky with the moon, the old level-2 background as
// far plane (tools/art/backdrop.mjs), skyline layers with readable signs, the elevated train,
// a wet street with reflections, rain and near-black edges.
import { NEON } from "../palettes.mjs";
import { ShapeBuilder } from "../shape-builder.mjs";
import { LayeredWorld } from "./layered-world.mjs";
import { neonEdges } from "./neon-edges.mjs";
import { NeonRain } from "./neon-rain.mjs";
import { NEON_PERIOD, STREET_TOP, buildNeonSkyline } from "./neon-skyline.mjs";
import { NEON_STYLE } from "./neon-style.mjs";
import { NeonTrain } from "./neon-train.mjs";

// Craters on the moon face (screen units from its centre).
function moonCraters() {
  const shapes = new ShapeBuilder();
  for (const [x, y, radius] of [[-0.5, 0.4, 0.35], [0.45, -0.2, 0.25], [-0.1, -0.6, 0.2]])
    shapes.disc(x, y, radius, "#aebbe0", 8);
  return shapes;
}

function neonDefinition(options) {
  const skyline = buildNeonSkyline();
  return {
    content: {
      // Moon high on the right half, under the score panel's height band (like the jungle sun).
      celestial: {
        color: NEON.moon,
        radius: 1.5,
        screenHeight: 0.14,
        screenShift: 0.16,
        halo: "#6f7fd0",
        haloSize: 4.6,
        detail: moonCraters(),
      },
      farPlane: { url: "./assets/backdrops/neon.png", texels: [287, 135], bottom: -9, speed: 0.08 },
      layers: { far: skyline.far, mid: skyline.mid, near: skyline.near },
      reflection: skyline.reflection,
      period: NEON_PERIOD,
      ground: { pattern: "street", tones: NEON.street, top: STREET_TOP, flow: 0 },
      glows: skyline.glows,
    },
    edges: neonEdges(),
    style: NEON_STYLE,
    landmarks: { signs: skyline.glows.filter((glow) => glow.layer === "mid").length, train: true, rain: !options.reducedMotion },
    extras: (scene) => {
      const train = new NeonTrain(scene.root, scene.backdrop.material, options);
      const rain = new NeonRain(scene.overlayGroup, options);
      return [
        {
          update: (distance, time, camera) => train.update(time, scene.backdrop.byName.mid, camera),
          setReducedMotion: (value) => {
            train.reducedMotion = value;
          },
        },
        rain,
      ];
    },
  };
}

export class NeonScene extends LayeredWorld {
  constructor(root, options) {
    super(root, options, neonDefinition(options));
  }
}
