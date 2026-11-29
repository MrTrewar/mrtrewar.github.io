// Geometry of course surfaces (spec 4.1): height along a slope, the take-off lift of a kicker or
// mushroom, crumbling plates and the drawn place of a moving roof. Pure functions over entities.
// A surface is { at, length, y, endY?, lift?, bounce?, crumble?, touched?, drift? }.
import { BLOCKS, PHYSICS } from "./constants.mjs";

export const nearEdge = (surface) => surface.at - surface.length / 2;
export const farEdge = (surface) => surface.at + surface.length / 2;
export const endHeight = (surface) => surface.endY ?? surface.y;

// Height at a course position: linear from y at the near edge to endY at the far edge, held
// beyond both ends (the overlap zone keeps the height of the lip).
export function surfaceHeight(surface, distance) {
  if (surface.endY === undefined || surface.endY === surface.y) return surface.y;
  const share = (distance - nearEdge(surface)) / surface.length;
  const clamped = Math.max(0, Math.min(1, share));
  return surface.y + (surface.endY - surface.y) * clamped;
}

// Take-off speed factor of a jump from this surface (kicker 1.35, mushroom 1.45, else 1).
export const launchFactor = (surface) => 1 + (surface?.lift ?? 0);

// A crumbling plate is gone once its time after the first touch has run out.
// (1e-9: exactly crumbleSeconds / FIXED_STEP ticks after the touch, despite float time.)
export const isGone = (surface, time) =>
  Boolean(surface.crumble) &&
  surface.touched !== undefined &&
  time - surface.touched >= BLOCKS.crumbleSeconds - 1e-9;

// Seconds left before a touched crumbling plate falls (Infinity for any other surface).
export const crumbleLeft = (surface, time) =>
  surface.crumble && surface.touched !== undefined
    ? Math.max(0, BLOCKS.crumbleSeconds - (time - surface.touched))
    : Infinity;

export const isDownhill = (surface) => endHeight(surface) < surface.y - 0.01;

// Where a moving roof is drawn while the rider is at `distance`. The simulation treats it as a
// static footprint { at, length }; drawn at at + drift·(distance − at) with a shorter length it
// overlaps the rider exactly where the footprint does, and it moves with drift × his tempo.
export function moverDrawn(surface, distance) {
  const drift = surface.drift ?? 0;
  const overlap = PHYSICS.overlap;
  return {
    at: surface.at + drift * (distance - surface.at),
    length: (1 - drift) * (surface.length + 2 * overlap) - 2 * overlap,
  };
}

// Footprint length of a moving roof that is drawn `drawnLength` long (inverse of moverDrawn).
export const moverFootprint = (drawnLength, drift) =>
  (drawnLength + 2 * PHYSICS.overlap) / (1 - drift) - 2 * PHYSICS.overlap;
