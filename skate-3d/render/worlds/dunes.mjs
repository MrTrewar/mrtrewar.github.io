// Pharaoh Dunes (evening, spec 6.2): palette sky with a big low sun, pyramid and dune silhouettes,
// temple ruins with braziers, sand ground, sand plumes and near-black edges. No image far plane:
// level3_bg.jpg of the old game shows a night skatepark, not dunes.
import { DUNES } from "../palettes.mjs";
import { dunesEdges } from "./dunes-edges.mjs";
import { DUNES_PERIOD, SAND_TOP, buildDunesSilhouettes } from "./dunes-silhouettes.mjs";
import { DUNES_STYLE } from "./dunes-style.mjs";
import { LayeredWorld } from "./layered-world.mjs";
import { SandPlumes } from "./sand-plumes.mjs";

function dunesDefinition(options) {
  const silhouettes = buildDunesSilhouettes();
  return {
    content: {
      // Big evening sun low on the left half, half behind the pyramids.
      celestial: {
        color: DUNES.sun,
        radius: 3.4,
        screenHeight: -0.02,
        screenShift: -0.1,
        halo: "#ff9a5a",
        haloSize: 13,
      },
      farPlane: null,
      layers: { far: silhouettes.far, mid: silhouettes.mid, near: silhouettes.near },
      period: DUNES_PERIOD,
      ground: { pattern: "sand", tones: DUNES.sand, top: SAND_TOP, flow: 0 },
      glows: silhouettes.glows,
    },
    edges: dunesEdges(),
    style: DUNES_STYLE,
    landmarks: { ...silhouettes.landmarks, plumes: !options.reducedMotion },
    extras: (scene) => [new SandPlumes(scene.root, options)],
  };
}

export class DunesScene extends LayeredWorld {
  constructor(root, options) {
    super(root, options, dunesDefinition(options));
  }
}
