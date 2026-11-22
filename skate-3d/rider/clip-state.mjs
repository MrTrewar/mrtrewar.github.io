// Which baked clip the rider shows for a simulation state. Pure (no three.js) for Node tests.
export const STEPS_PER_SECOND = 12;
export const STEP = 1 / STEPS_PER_SECOND;
export const TAKEOFF_SECONDS = 0.25;
export const LANDING_SECONDS = 0.33;
export const BAIL_SECONDS = 0.5;
// A sketchy landing (spec 3.4) catches itself in a crouch for this long.
export const SKETCHY_SECONDS = 0.6;

export const LOOPING = Object.freeze([
  "roll",
  "push",
  "brake",
  "crouch",
  "air",
  "grind-fifty",
  "grind-five-o",
  "grind-nose",
  "grind-board",
]);
export const ONE_SHOTS = Object.freeze(["takeoff", "land", "bail"]);
export const LAYERS = Object.freeze([
  "layer-tuck",
  "layer-reach",
  "layer-spread",
  "layer-legs",
]);

const GRIND_CLIPS = Object.freeze({
  fiftyfifty: "grind-fifty",
  nosegrind: "grind-nose",
  fiveo: "grind-five-o",
  boardslide: "grind-board",
});

function landingClip(run) {
  if (run.landingQuality === "bail" && run.landingTime < BAIL_SECONDS)
    return "bail";
  if (run.landingQuality === "sketchy" && run.landingTime < SKETCHY_SECONDS)
    return "crouch";
  if (run.landingTime < LANDING_SECONDS) return "land";
  return null;
}

export function chooseClip(run, state) {
  if (!run || state === "intro" || state === "loading") return "roll";
  if (state === "crashing" || state === "over") return "bail";
  if (run.rail !== null && run.rail !== undefined)
    return GRIND_CLIPS[run.grind?.type] || "grind-fifty";
  if (run.support === null || run.support === undefined) {
    return run.didJump && run.jumpTime < TAKEOFF_SECONDS ? "takeoff" : "air";
  }
  const landing = landingClip(run);
  if (landing) return landing;
  if (run.held?.grab) return "crouch";
  if (run.axis > 0) return "push";
  if (run.axis < 0) return "brake";
  return "roll";
}

// Squash on landing and stretch on take-off around the board contact (2 to 4 steps).
const LANDING_SQUASH = [0.84, 0.9, 0.96];
const TAKEOFF_STRETCH = [1.1, 1.05];

export function squash(run, state) {
  if (!run || state !== "playing") return 1;
  const step = (seconds) => Math.floor(seconds * STEPS_PER_SECOND);
  if (run.support === null && run.didJump) {
    return TAKEOFF_STRETCH[step(run.jumpTime)] || 1;
  }
  if (run.support !== null && run.landingTime < 1)
    return LANDING_SQUASH[step(run.landingTime)] || 1;
  return 1;
}

export const quantize = (seconds) =>
  Math.floor(seconds * STEPS_PER_SECOND) / STEPS_PER_SECOND;
