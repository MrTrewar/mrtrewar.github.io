// Landing check (spec 3.4): every trick component is safe, a little off, or lost.
import { LANDING } from "./constants.mjs";
import { holdingTrick, trickPieces } from "./tricks.mjs";

export const QUALITY = Object.freeze({
  perfect: "perfect",
  clean: "clean",
  sketchy: "sketchy",
  bail: "bail",
});

const offWhole = (value) => Math.abs(value - Math.round(value));

// Deviation of each component in degrees; the grab is late when released too shortly before.
export function componentStates(air, onRail = false) {
  const states = [];
  if (air.flip) {
    const degrees = offWhole(air.flip.turns) * 360;
    states.push(
      degrees <= LANDING.boardSafe
        ? "safe"
        : degrees <= LANDING.sketchy
          ? "off"
          : "lost",
    );
  }
  if (air.spin) {
    const degrees = offWhole(air.spin.halves) * 180;
    states.push(
      degrees <= LANDING.bodySafe
        ? "safe"
        : degrees <= LANDING.sketchy
          ? "off"
          : "lost",
    );
  }
  if (air.grab?.posed && !onRail) {
    const late =
      air.grab.held || air.time - air.grab.releasedAt < LANDING.grabRelease;
    states.push(late ? "off" : "safe");
  }
  return states;
}

// null: a jump without a trick is not judged.
export function judgeLanding(air, onRail = false) {
  const pieces = trickPieces(air);
  const states = componentStates(air, onRail);
  const allSafe = states.every((state) => state === "safe");
  if (!pieces.length && allSafe) return null;
  if (holdingTrick(air, onRail)) return QUALITY.bail;
  const off = states.filter((state) => state === "off").length;
  if (states.includes("lost") || off > 1) return QUALITY.bail;
  if (off === 1) return QUALITY.sketchy;
  const caughtLate =
    air.lastRelease !== null &&
    air.time - air.lastRelease <= LANDING.perfectRelease;
  return caughtLate ? QUALITY.perfect : QUALITY.clean;
}
