// Attributes every award, bank and combo drop of a Run to its source (ride-v4 scoring).
import { Run, FIXED_STEP } from "./course.mjs";

const CATEGORIES = [
  "trick",
  "perfect",
  "grindLanding",
  "transfer",
  "grindTime",
];
const PERFECT_BONUS = 80;
const PERFECT_BASES = new Set([180, 300]);
const GRIND_RATE = { wild: 75, normal: 45 };

export const emptyPool = () =>
  Object.fromEntries(
    CATEGORIES.flatMap((category) => [
      [`${category}Base`, 0],
      [`${category}Actual`, 0],
    ]),
  );

function movePool(from, into) {
  for (const key of Object.keys(from)) {
    into[key] += from[key];
    from[key] = 0;
  }
}

export const poolTotal = (pool, suffix = "Actual") =>
  CATEGORIES.reduce((sum, category) => sum + pool[`${category}${suffix}`], 0);

export const poolGroups = (pool) => ({
  trick: pool.trickActual,
  grind: pool.grindLandingActual + pool.grindTimeActual,
  bonus: pool.perfectActual + pool.transferActual,
  base: poolTotal(pool, "Base"),
  actual: poolTotal(pool, "Actual"),
});

export function mergePools(...pools) {
  const merged = emptyPool();
  for (const pool of pools)
    for (const key of Object.keys(pool)) merged[key] += pool[key];
  return merged;
}

// Wraps the instance methods (not the source file), so the game code stays untouched.
export function attachLedger(run) {
  const ledger = {
    pending: emptyPool(),
    banked: emptyPool(),
    lost: emptyPool(),
    bankEvents: [],
    dropEvents: [],
    awardMultipliers: [],
    railBefore: null,
    multiplierBefore: 1,
  };
  const add = (category, base, multiplier) => {
    ledger.pending[`${category}Base`] += base;
    ledger.pending[`${category}Actual`] += base * multiplier;
  };
  const { award, bank, dropCombo } = Run.prototype;
  run.award = function awardWithLedger(base, label, chain = true) {
    award.call(this, base, label, chain);
    ledger.awardMultipliers.push(this.multiplier);
    if (label === "GRIND" || label === "WILD LINE")
      return add("grindLanding", base, this.multiplier);
    if (label === "RAIL TRANSFER")
      return add("transfer", base, this.multiplier);
    const perfectPart = PERFECT_BASES.has(base) ? PERFECT_BONUS : 0;
    add("perfect", perfectPart, this.multiplier);
    return add("trick", base - perfectPart, this.multiplier);
  };
  run.bank = function bankWithLedger() {
    if (this.pending) {
      ledger.bankEvents.push({
        time: this.time,
        points: Math.floor(this.pending),
        multiplier: this.multiplier,
      });
      movePool(ledger.pending, ledger.banked);
    }
    bank.call(this);
  };
  run.dropCombo = function dropWithLedger() {
    if (this.pending > 0) {
      ledger.dropEvents.push({
        time: this.time,
        points: Math.floor(this.pending),
        dead: this.y < -3.6,
      });
    }
    movePool(ledger.pending, ledger.lost);
    dropCombo.call(this);
  };
  ledger.beforeTick = () => {
    ledger.railBefore = run.rail;
    ledger.multiplierBefore = run.multiplier;
  };
  // Grind time accrues in tick() only while the rider stays on the same rail for the whole step.
  ledger.afterTick = () => {
    if (ledger.railBefore === null || run.rail !== ledger.railBefore) return;
    const rail = run.entities.find((entity) => entity.id === run.rail);
    const rate = rail?.route === "wild" ? GRIND_RATE.wild : GRIND_RATE.normal;
    add("grindTime", rate * FIXED_STEP, ledger.multiplierBefore);
  };
  return ledger;
}
