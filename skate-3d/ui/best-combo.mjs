// The best banked combo of a run with its trick sequence, for the result card (spec 10). The
// simulation keeps only the best points (run.bestLine); the names come from the run events.
import { grindLabel, tricksLabel } from "./trick-label.mjs";

const combo = { open: [], best: null };

export function resetBestCombo() {
  combo.open = [];
  combo.best = null;
}

export function noteComboEvent(event) {
  if (event.type === "grind") combo.open.push(grindLabel(event.grind));
  if (event.type !== "land" && event.type !== "bank") return;
  if (event.type === "land") {
    const { landing } = event;
    if (landing?.quality === "bail") combo.open = [];
    else if (landing?.tricks.length) combo.open.push(tricksLabel(landing.tricks));
    return;
  }
  if (!combo.best || event.points > combo.best.points)
    combo.best = Object.freeze({
      points: event.points,
      links: event.links,
      labels: Object.freeze([...combo.open]),
    });
  combo.open = [];
}

export const bestCombo = () => combo.best;
