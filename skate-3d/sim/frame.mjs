// The rider in the frame (spec 5, since gate C second showing, 2026-11-22). The camera travels with
// the travel tempo; the rider with his ground speed (travel tempo × push, brake, air control and
// bail), so the difference moves him ahead of or behind his resting point (run.offset, world units,
// + is ahead). A spring pulls the camera after him, soft walls keep him inside the frame. Only the
// drawing reads the offset (render/scene.mjs); it is state of the Run so it advances tick by tick
// with the rider (no shimmer between frames) and replays exactly.
import { FRAME } from "./constants.mjs";
import { clamp } from "./physics.mjs";
import { tempoBase } from "./tempo.mjs";

const { anchor: ANCHOR } = FRAME;

// Share of the way from the slow to the fast end of the anchor range for a cruise tempo.
const tempoShare = (tempo) =>
  clamp(
    (tempo - ANCHOR.slowTempo) / (ANCHOR.fastTempo - ANCHOR.slowTempo),
    0,
    1,
  );

// Resting point of the rider as a share of the screen width: 30 % at the start tempo, 15 % at top
// tempo, so the faster he goes, the more he sees ahead (look-ahead instead of zoom).
export const riderAnchor = (tempo) =>
  ANCHOR.slow + (ANCHOR.fast - ANCHOR.slow) * tempoShare(tempo);

// How far the rider may get behind (back to 10 %) and ahead (up to 65 %) of his resting point, in
// world units of the reference width.
export const frameWalls = (anchor) => ({
  behind: (anchor - FRAME.behind) * FRAME.width,
  ahead: (FRAME.ahead - anchor) * FRAME.width,
});

// Tempo the camera travels with: stage base × flow × trick boost × grind on the ground, the
// take-off tempo in the air; no push, brake, air control or bail (those are the rider's own speed).
export const travelTempo = (run) =>
  run.airborne ? run.launchTempo : tempoBase(run);

// Tempo the resting point follows: stage base × flow (no boost, so it does not twitch).
export const cruiseTempo = (run) =>
  run ? run.base * run.flowFactor : ANCHOR.slowTempo;

// Offset after one tick: the rider's own speed moves it, the camera spring and the soft walls pull
// it back. Only + − × ÷, min and max (replay rule of sim/).
export function nextOffset(offset, ownSpeed, tempo, dt) {
  const walls = frameWalls(riderAnchor(tempo));
  const follow =
    FRAME.followSlow +
    (FRAME.followFast - FRAME.followSlow) * tempoShare(tempo);
  const aheadSoft = walls.ahead * (1 - FRAME.soft);
  const behindSoft = walls.behind * (1 - FRAME.soft);
  const pull =
    follow * offset +
    FRAME.edgeRate * Math.max(0, offset - aheadSoft) +
    FRAME.edgeRate * Math.min(0, offset + behindSoft);
  return clamp(offset + (ownSpeed - pull) * dt, -walls.behind, walls.ahead);
}

export function updateFrame(run, dt) {
  run.offset = nextOffset(
    run.offset,
    run.speed - travelTempo(run),
    cruiseTempo(run),
    dt,
  );
}
