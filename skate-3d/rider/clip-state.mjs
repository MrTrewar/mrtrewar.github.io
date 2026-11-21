// Which baked clip the rider shows for a simulation state. Pure (no three.js) for Node tests.
export const STEPS_PER_SECOND = 12;
export const STEP = 1 / STEPS_PER_SECOND;
export const TAKEOFF_SECONDS = 0.25;
export const LANDING_SECONDS = 0.33;
export const BAIL_SECONDS = 0.5;
const STEER_THRESHOLD = 0.3;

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

// Grind pose from the steering: neutral 50-50, forward nosegrind, back 5-0; wild lines boardslide.
function grindClip(run) {
  const rail = run.entities?.find((entity) => entity.id === run.rail);
  if (rail?.route === "wild") return "grind-board";
  if (run.axis > STEER_THRESHOLD) return "grind-nose";
  if (run.axis < -STEER_THRESHOLD) return "grind-five-o";
  return "grind-fifty";
}

export function chooseClip(run, state) {
  if (!run || state === "intro" || state === "loading") return "roll";
  if (state === "crashing" || state === "over") return "bail";
  if (run.rail) return grindClip(run);
  if (run.support === null || run.support === undefined) {
    return run.didJump && run.jumpTime < TAKEOFF_SECONDS ? "takeoff" : "air";
  }
  if (run.landingQuality === "ZU KURZ" && run.landingTime < BAIL_SECONDS)
    return "bail";
  if (run.landingTime < LANDING_SECONDS) return "land";
  if (run.axis > STEER_THRESHOLD) return "push";
  if (run.axis < -STEER_THRESHOLD) return "brake";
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
