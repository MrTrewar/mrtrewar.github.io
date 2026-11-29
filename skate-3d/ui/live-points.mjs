// The combo value a clean landing would give right now: the open combo plus the tricks of the
// running flight (points only count at the landing, spec 3.6; the display shows them live).
import { TRICK } from "../sim/constants.mjs";
import { specialActive } from "../sim/flow.mjs";
import { addTrick, comboValue } from "../sim/scoring.mjs";
import { trickName } from "../sim/trick-names.mjs";
import { piecePoints, trickPieces } from "../sim/tricks.mjs";

// { value, links } of the combo as a clean landing would leave it.
export function liveCombo(run) {
  const pieces = run.air ? trickPieces(run.air) : [];
  if (!pieces.length) return { value: run.pending, links: run.combo.links };
  const special = run.air.special || specialActive(run.flow);
  const factor = special ? TRICK.specialFactor : 1;
  const combo = structuredClone(run.combo);
  for (const piece of pieces)
    addTrick(combo, trickName(piece, special).id, piecePoints(piece) * factor);
  return { value: comboValue(combo), links: combo.links };
}

export const livePending = (run) => liveCombo(run).value;
