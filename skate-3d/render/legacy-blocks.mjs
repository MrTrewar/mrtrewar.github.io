// Placeholder marks for the phase-5 blocks in the worlds that are not redrawn yet (Neon District,
// Pharaoh Dunes; their drawing is part 2 of phase 5): a lit lip on a kicker, a glowing cap on a
// mushroom, dark cracks on a crumbling plate, hanging cables on a moving roof. The tilt of slopes
// and kickers and the place of a moving roof come from LegacySurfaces (render/surface-pose.mjs).
import { Batch } from "../jungle-scene.mjs";

const TONES = Object.freeze({
  city: Object.freeze({ lip: "#6fece8", cap: "#ff749d", crack: "#0b1220", cable: "#2b3a4b" }),
  egypt: Object.freeze({ lip: "#ffda87", cap: "#3fb6a8", crack: "#5a3f28", cable: "#7a5a36" }),
});
const CRACKS = Object.freeze([-0.32, -0.05, 0.3]);

export function addLegacyBlockMarks(group, entity, theme) {
  const tones = TONES[theme];
  if (!tones) return;
  const { length, width, motif } = entity;
  const marks = new Batch(group);
  if (motif === "kicker")
    marks.box([width / 2 + 0.04, -0.1, -length / 2 + 0.15], [0.08, 0.2, 0.3], tones.lip, "metal");
  if (motif === "mushroom") {
    marks.box([0, -0.2, 0], [width + 0.1, 0.4, length + 0.3], tones.cap, "metal");
    marks.box([0, -3.5, 0], [0.7, 6.5, Math.min(1.2, length * 0.4)], "#e8dcb8");
  }
  if (motif === "crumble")
    for (const share of CRACKS)
      marks.box([width / 2 + 0.03, -0.25, share * length], [0.06, 0.4, 0.08], tones.crack);
  if (motif === "mover")
    for (const end of [-1, 1])
      marks.box([-0.2, 6, end * (length / 2 - 0.3)], [0.08, 12, 0.08], tones.cable, "metal");
  marks.finish();
}
