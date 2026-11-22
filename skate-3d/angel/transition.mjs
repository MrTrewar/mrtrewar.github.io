// From the crash to the shooter (spec 16.1, 16.2): the crash bursts as before, the angel rises
// from 0.7 s, from 1.7 s the last skate frame dissolves into the angel sky, at 2.2 s the shooter
// starts. Space, Enter or a tap skip from 0.4 s until then; after a skip the card is up and the
// next key restarts at once. Without angel mode (?angel=off) spec 3.7 holds unchanged.
export const TRANSITION = Object.freeze({
  hintAt: 0.15,
  skipFrom: 0.4,
  riseFrom: 0.7,
  dissolveFrom: 1.7,
  total: 2.2,
  // Rise: accelerating, this many units in the second of the rise.
  riseUnits: 9,
});

// After the hit the angel bursts; the result card follows after this long.
export const HIT_EFFECT = 0.8;

export function transitionPhase(age) {
  if (age < TRANSITION.riseFrom) return "crash";
  if (age < TRANSITION.dissolveFrom) return "rise";
  if (age < TRANSITION.total) return "dissolve";
  return "done";
}

// Height of the rising angel above the crash point (units), 0 before the rise.
export function riseHeight(age) {
  const time = Math.max(0, age - TRANSITION.riseFrom);
  const span = TRANSITION.dissolveFrom - TRANSITION.riseFrom;
  const share = Math.min(time, span) / span;
  return TRANSITION.riseUnits * share * share;
}

// Share of the angel frame in the dissolve, 0 … 1.
export function dissolveAmount(age) {
  const span = TRANSITION.total - TRANSITION.dissolveFrom;
  return Math.max(0, Math.min(1, (age - TRANSITION.dissolveFrom) / span));
}

// What Space, Enter or a tap do after a crash. step: "transition" (crash until the shooter),
// "shooter", "card"; angel: whether angel mode is on.
export function afterCrashKey({ age, step, angel }) {
  if (step === "card") return "restart";
  if (step === "shooter") return "none";
  if (age < TRANSITION.skipFrom) return "none";
  if (!angel) return "restart";
  return age < TRANSITION.total ? "skip" : "none";
}
