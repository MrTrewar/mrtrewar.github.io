// Points of the angel section and the summed result of a run (spec 16.7). A chain counts kills
// at most 1.2 s apart; every fifth kill of a chain raises the factor by one, up to ×4.
import { CHAIN } from "./constants.mjs";

export const chainMultiplier = (chain) =>
  Math.min(CHAIN.max, 1 + Math.floor(chain / CHAIN.step));

// skate: the booked skate result; angel: the angel section's result, or null when skipped.
export function totalResult(skate, angel) {
  const angelScore = angel?.score ?? 0;
  return Object.freeze({
    ...skate,
    score: skate.score + angelScore,
    skate: skate.score,
    angel: angelScore,
    skipped: angel === null,
    kills: angel?.kills ?? 0,
    flightTime: angel?.time ?? 0,
    bestChain: angel?.bestChain ?? 0,
    altitude: angel?.altitude ?? 0,
    cause: angel?.cause ?? null,
  });
}
