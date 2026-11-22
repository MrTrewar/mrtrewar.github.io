// Fixed-zoom side camera (spec section 5). Screen x grows towards -z, so the rider at z = 0
// appears at 0.5 + center / width of the screen width.

// Look-ahead instead of zoom: the rider rests at 30 % of the width at the start tempo and at 15 %
// at top tempo (sim/frame.mjs riderAnchor, values in sim/constants.mjs FRAME.anchor; the range
// 13 → 20.9 m/s and 22 → 15 % since gate C for 0.8 s preview at Fire, tools/lab/camera-variants.mjs).
// Since the second showing of gate C (2026-11-22) the rider moves away from that resting point
// with his own speed (run.offset, A/D and air control); the camera only follows him with a spring,
// so it stays calm and does not answer every key press.
import { FRAME } from "./sim/constants.mjs";
import { cruiseTempo, riderAnchor } from "./sim/frame.mjs";

export { cruiseTempo, riderAnchor };
export const ANCHOR = FRAME.anchor;

// The walls of sim/frame.mjs are measured on the narrowest landscape view (34 units); on narrower
// views (portrait, 24.4 units until phase 4) the drawing keeps the rider inside this share.
export const SCREEN = Object.freeze({ min: 0.08, max: 0.7 });

// Vertical: the camera eases to the resting height of the last landing and snaps onto it.
export const VERTICAL = Object.freeze({
  rate: 18,
  snap: 1 / 32,
  base: 1.1,
  surfaceShare: 0.45,
});

// Camera centre on the z axis for a rider at z = 0 who is `offset` units ahead of his resting
// point at `anchor` (share of the width).
export const sideCameraCenter = (width, anchor = ANCHOR.slow, offset = 0) =>
  (anchor - 0.5) * width + offset;

// The offset as drawn on a view `width` units wide.
export const displayOffset = (offset, width, anchor) =>
  Math.min(
    (SCREEN.max - anchor) * width,
    Math.max((SCREEN.min - anchor) * width, offset),
  );

// World units visible ahead of the rider at rest.
export const forwardView = (width, tempo) => (1 - riderAnchor(tempo)) * width;

export const restingHeight = (surfaceY, drop = 0) =>
  VERTICAL.base + surfaceY * VERTICAL.surfaceShare + drop;

// Eases towards the target (exponential, no overshoot) and snaps when within VERTICAL.snap.
export function followHeight(current, target, dt, snap = false) {
  if (snap) return target;
  const eased = target + (current - target) * Math.exp(-VERTICAL.rate * dt);
  return Math.abs(eased - target) <= VERTICAL.snap ? target : eased;
}
