// Where the near-black overlay edges sit (spec 6.1, steps 5 and 6), shared by the jungle and the
// layered worlds; no three.js, so the rule is tested in Node (tools/edge-parallax.test.mjs).
//
// Horizontal: the edges are a layer in front of the decks and run past PARALLAX times as fast,
// measured on the camera's place on the course (distance − camera.z). A/D moves the rider and the
// camera by the same amount on the z axis, so the rider's own movement never drags them along.
//
// Vertical (fix 2026-11-27, "die schwarzen Kugeln unten bewegen sich mit"): the bottom edge used to
// be glued to the lower screen border, so it stood still in the picture while the camera followed
// a jump upwards (3.7 units at 844×390) or rose with the angel (9 units), and everything else sank.
// Now it hangs on the course like a foreground: when the camera is `rise` units above its resting
// height for a ride on the ground (`camera.restY`), the bottom edge drops PARALLAX × rise, faster
// than the decks. Below that resting height it climbs at most MAX_CLIMB, so its base band (3 units
// deep) never shows a gap. The top edge stays a frame at the upper border: hanging fronds that came
// down with the camera would cover the rider at the top of a jump.
import { snapToGrid } from "../pixel-grid.mjs";

export const PARALLAX = 1.25;
export const MAX_CLIMB = 1.5;
export const TOP_INSET = 1;

const wrap = (value, period) => ((value % period) + period) % period;

// camera: { z, y, width, height, restY? }; returns world positions of the edge meshes.
export function edgePlacement(distance, camera, { period, bottomLift = 0.9 }) {
  const z = snapToGrid(
    wrap((distance - camera.z) * PARALLAX, period) + camera.z,
  );
  const rise = camera.y - (camera.restY ?? camera.y);
  const drop = Math.max(-MAX_CLIMB, rise * PARALLAX);
  return {
    z,
    topY: snapToGrid(camera.y + camera.height / 2 - TOP_INSET),
    bottomY: snapToGrid(camera.y - camera.height / 2 + bottomLift - drop),
  };
}
