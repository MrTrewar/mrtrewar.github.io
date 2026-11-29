// Perfect-information bots built on tools/course-driver.mjs plus a ledger that attributes points to sources.
import { Run, FIXED_STEP, planJump, ticksUntilLanding } from "./lib.mjs";

const CATEGORIES = [
  "trick",
  "perfect",
  "grindLanding",
  "transfer",
  "grindTime",
];
const PERFECT_BONUS = 80;
const GRIND_RATE = { wild: 75, normal: 45 };
// catch() opens a 0.16 s window; pressing 5 ticks (83 ms) before touchdown is safely inside it.
const CATCH_LEAD_TICKS = 5;

export const emptyPool = () =>
  Object.fromEntries(
    CATEGORIES.flatMap((category) => [
      [`${category}Base`, 0],
      [`${category}Actual`, 0],
    ]),
  );
const movePool = (from, into) => {
  for (const key of Object.keys(from)) {
    into[key] += from[key];
    from[key] = 0;
  }
};
export const poolTotal = (pool, suffix = "Actual") =>
  CATEGORIES.reduce((sum, category) => sum + pool[`${category}${suffix}`], 0);
export const poolGroups = (pool) => ({
  trick: pool.trickActual,
  grind: pool.grindLandingActual + pool.grindTimeActual,
  bonus: pool.perfectActual + pool.transferActual,
  base: poolTotal(pool, "Base"),
  actual: poolTotal(pool, "Actual"),
});

// Wraps the instance methods (not the source file) so every award, bank and drop is attributed exactly.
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
  run.award = function (base, label, chain = true) {
    award.call(this, base, label, chain);
    ledger.awardMultipliers.push(this.multiplier);
    if (label === "GRIND" || label === "WILD LINE")
      return add("grindLanding", base, this.multiplier);
    if (label === "RAIL TRANSFER")
      return add("transfer", base, this.multiplier);
    const perfectPart = base === 180 || base === 300 ? PERFECT_BONUS : 0;
    add("perfect", perfectPart, this.multiplier);
    add("trick", base - perfectPart, this.multiplier);
  };
  run.bank = function () {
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
  run.dropCombo = function () {
    if (this.pending > 0)
      ledger.dropEvents.push({
        time: this.time,
        points: Math.floor(this.pending),
        dead: this.y < -3.6,
      });
    movePool(ledger.pending, ledger.lost);
    dropCombo.call(this);
  };
  ledger.beforeTick = () => {
    ledger.railBefore = run.rail;
    ledger.multiplierBefore = run.multiplier;
  };
  ledger.afterTick = () => {
    // Grind time accrues in tick() only while the rider stays on the same rail for the whole step.
    if (ledger.railBefore === null || run.rail !== ledger.railBefore) return;
    const rail = run.entities.find((entity) => entity.id === run.rail);
    add(
      "grindTime",
      (rail?.route === "wild" ? GRIND_RATE.wild : GRIND_RATE.normal) *
        FIXED_STEP,
      ledger.multiplierBefore,
    );
  };
  return ledger;
}

const recentre = (run) => -run.x * 2;

// One loop for every scripted bot. `observe` receives the state after each tick.
export function runBot({
  seed,
  wild,
  useCatch = false,
  risky = false,
  seconds,
  steerPolicy = recentre,
  pressPolicy = null,
  observe = null,
}) {
  const events = [];
  const run = new Run(seed, (event) => events.push(event));
  const ledger = attachLedger(run);
  const totalTicks = Math.round(seconds * 60);
  for (let tickIndex = 0; tickIndex < totalTicks && !run.dead; tickIndex++) {
    const plan = planJump(run, wild);
    const pressed = pressPolicy ? pressPolicy(run, plan) : Boolean(plan?.jump);
    if (pressed) run.jump(risky);
    run.steer(steerPolicy(run));
    const descending =
      run.didJump && !run.catchAttempted && run.support === null && run.vy < 0;
    if (
      useCatch &&
      descending &&
      ticksUntilLanding(run, CATCH_LEAD_TICKS, run.axis) !== null
    )
      run.catch();
    ledger.beforeTick();
    events.length = 0;
    const stateBefore = {
      support: run.support,
      rail: run.rail,
      y: run.y,
      speed: run.speed,
    };
    run.tick(FIXED_STEP);
    ledger.afterTick();
    if (observe)
      observe({ run, tickIndex, events, pressed, ledger, plan, stateBefore });
  }
  return { run, ledger };
}

export const BOTS = Object.freeze({
  a: { label: "a: perfect, lower route", wild: false, useCatch: false },
  b: { label: "b: perfect, wild rails", wild: true, useCatch: false },
  c: { label: "c: wild rails + catch", wild: true, useCatch: true },
});
