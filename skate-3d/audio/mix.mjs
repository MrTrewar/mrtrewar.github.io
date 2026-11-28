// Which voices play (spec 9): Cruise bass and drums, Flow adds the pad, Fire the melody, SPECIAL
// lifts the melody an octave. The start screen plays three voices behind the closed headphone
// filter; the angel piece starts with three and adds the melody after ANGEL_LEAD_AFTER seconds.
// Pure, tested in Node.
export const ANGEL_LEAD_AFTER = 12;

const CRUISE = Object.freeze(["drums", "bass"]);
const FLOW = Object.freeze(["drums", "bass", "pad"]);
const FIRE = Object.freeze(["drums", "bass", "pad", "lead"]);
const BY_STAGE = Object.freeze([CRUISE, FLOW, FIRE]);

// Headphone motif (spec 9): cutoff of the music low-pass in Hz.
export const HEADPHONES = Object.freeze({
  menu: 650,
  open: 16000,
  bail: 600,
  // Seconds: the filter snaps shut on a bail and opens again over `reopen`.
  close: 0.03,
  reopen: 0.45,
});

export function mixFor({ scene = "ride", flowStage = 0, special = false, angelTime = 0 } = {}) {
  if (scene === "menu") return Object.freeze({ voices: FLOW, octave: 0 });
  if (scene === "angel")
    return Object.freeze({ voices: angelTime >= ANGEL_LEAD_AFTER ? FIRE : FLOW, octave: 0 });
  const voices = special ? FIRE : BY_STAGE[Math.max(0, Math.min(2, flowStage))];
  return Object.freeze({ voices, octave: special ? 1 : 0 });
}

export const sameMix = (a, b) =>
  a.octave === b.octave && a.voices.length === b.voices.length && a.voices.every((v, i) => v === b.voices[i]);
