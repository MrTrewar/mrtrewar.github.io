// Fixed-zoom side camera (spec section 5). Screen x grows towards -z, so the rider at z = 0
// appears at 0.5 + center / width of the screen width.

// Look-ahead instead of zoom: the rider sits at 30 % of the width at the base tempo and moves to
// 15 % as the tempo rises. Tempo here is the cruise tempo (stage base × flow factor), without push,
// brake or bail, so the frame does not twitch with every push. Since gate C (2026-11-22) the range
// follows the faster tempo: 13 m/s (first stage) to 20.9 m/s (top stage at Fire); 22 % → 15 %
// because free jumps at Fire needed it for 0.8 s preview (tools/lab/camera-variants.mjs).
export const ANCHOR = Object.freeze({
  slow: 0.3,
  fast: 0.15,
  slowTempo: 13,
  fastTempo: 20.9,
});

// Vertical: the camera eases to the resting height of the last landing and snaps onto it.
export const VERTICAL = Object.freeze({
  rate: 18,
  snap: 1 / 32,
  base: 1.1,
  surfaceShare: 0.45,
});

export function riderAnchor(tempo) {
  const share =
    (tempo - ANCHOR.slowTempo) / (ANCHOR.fastTempo - ANCHOR.slowTempo);
  const clamped = Math.min(1, Math.max(0, share));
  return ANCHOR.slow + (ANCHOR.fast - ANCHOR.slow) * clamped;
}

// Camera centre on the z axis for a rider at z = 0.
export const sideCameraCenter = (width, anchor = ANCHOR.slow) =>
  (anchor - 0.5) * width;

// World units visible ahead of the rider.
export const forwardView = (width, tempo) => (1 - riderAnchor(tempo)) * width;

// Tempo the anchor follows: stage base × flow factor of a Run.
export const cruiseTempo = (run) =>
  run ? run.base * run.flowFactor : ANCHOR.slowTempo;

export const restingHeight = (surfaceY, drop = 0) =>
  VERTICAL.base + surfaceY * VERTICAL.surfaceShare + drop;

// Eases towards the target (exponential, no overshoot) and snaps when within VERTICAL.snap.
export function followHeight(current, target, dt, snap = false) {
  if (snap) return target;
  const eased = target + (current - target) * Math.exp(-VERTICAL.rate * dt);
  return Math.abs(eased - target) <= VERTICAL.snap ? target : eased;
}
