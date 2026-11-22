// Combo (spec 3.6): value = sum of base points × number of links (capped). The same trick in the
// same combo counts 100, 75, 50, 25 %. A ring of 1.0 s after a platform landing banks it unless a
// new trick or grind starts first.
import { COMBO } from "./constants.mjs";

export function newCombo() {
  return { links: 0, base: 0, uses: {}, ring: null, names: [] };
}

export const comboValue = (combo) =>
  Math.floor(combo.base * Math.min(combo.links, COMBO.maxLinks));

export const isOpen = (combo) => combo.base > 0 || combo.links > 0;

const repeatShare = (uses) =>
  COMBO.repeatShares[Math.min(uses, COMBO.repeatShares.length - 1)];

// Adds a trick; link: false adds points without a new link (sketchy landings). Returns the points.
export function addTrick(combo, id, points, { link = true } = {}) {
  const uses = combo.uses[id] || 0;
  const counted = points * repeatShare(uses);
  combo.uses[id] = uses + 1;
  combo.base += counted;
  if (link) {
    combo.links += 1;
    combo.names.push(id);
  }
  combo.ring = null;
  return counted;
}

// Grind seconds add to the base of the running grind link.
export function addPoints(combo, points) {
  combo.base += points;
}

export const startRing = (combo) => {
  if (isOpen(combo)) combo.ring = COMBO.ringSeconds;
};

export const holdRing = (combo) => {
  combo.ring = null;
};

// Counts the ring down; true when it ran out and the combo is due to be banked.
export function tickRing(combo, dt) {
  if (combo.ring === null) return false;
  combo.ring = Math.max(0, combo.ring - dt);
  return combo.ring === 0;
}
