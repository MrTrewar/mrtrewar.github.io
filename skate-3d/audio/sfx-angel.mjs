// Sound effects of the angel section (spec 16, phase 6), same format as audio/sfx-skate.mjs. The
// own fire is a short, dull, very soft tick (round 2, user: "der fuer sound ist zu laut": level
// 0.12 → 0.034, 1500 → 1000 Hz, low-pass 3500 → 2200 Hz); which volleys tick and how loud is in
// audio/fire-sound.mjs. Warnings announce what comes (subway horn, laser charge, rocket beeps).
export const ANGEL_SFX = Object.freeze({
  "angel.rise": {
    level: 0.5,
    layers: [
      { frequency: 330, attack: 0.2, sustain: 0.6, release: 0.5, shape: 1, slide: 1.2, repeatTime: 0.06, tremolo: 0.3, filter: -4000 },
      { at: 0.4, volume: 0.5, frequency: 880, sustain: 0.05, release: 0.9 },
    ],
  },
  flap: {
    level: 0.28,
    gap: 0.2,
    spread: 0.08,
    layers: [{ frequency: 300, attack: 0.04, sustain: 0.02, release: 0.12, shape: 4, slide: -1, sustainVolume: 0.6, filter: -900 }],
  },
  fire: {
    level: 0.034,
    gap: 0.07,
    spread: 0.04,
    layers: [{ frequency: 1000, release: 0.04, shape: 1, slide: -6, filter: -2200 }],
  },
  hit: {
    level: 0.2,
    gap: 0.09,
    spread: 0.1,
    layers: [{ frequency: 500, release: 0.03, shape: 4, filter: -2000 }],
  },
  kill: {
    level: 0.45,
    gap: 0.04,
    spread: 0.08,
    layers: [
      { frequency: 500, attack: 0.005, sustain: 0.02, release: 0.18, shape: 4, shapeCurve: 1.5, noise: 0.4, bitCrush: 0.3, filter: -3500 },
      { volume: 0.5, frequency: 880, release: 0.08, shape: 1, slide: -10 },
    ],
  },
  "kill.big": {
    level: 0.7,
    layers: [
      { frequency: 200, attack: 0.01, sustain: 0.2, release: 0.9, shape: 4, shapeCurve: 1.9, noise: 0.6, bitCrush: 0.6, filter: -2200 },
      { frequency: 60, sustain: 0.1, release: 0.6, slide: -0.3 },
      { at: 0.25, volume: 0.6, frequency: 300, attack: 0.01, release: 0.5, shape: 4, shapeCurve: 1.9, bitCrush: 0.5, filter: -2500 },
    ],
  },
  big: {
    level: 0.5,
    layers: [
      { frequency: 110, attack: 0.08, sustain: 0.4, release: 0.4, shape: 2, repeatTime: 0.1, tremolo: 0.2, sustainVolume: 0.8, filter: -800 },
      { volume: 0.7, frequency: 165, attack: 0.08, sustain: 0.4, release: 0.4, shape: 2, sustainVolume: 0.8, filter: -800 },
    ],
  },
  "warn.subway": {
    level: 0.4,
    layers: [
      { frequency: 370, attack: 0.01, sustain: 0.16, release: 0.05, shape: 5, shapeCurve: 0.6, filter: -1500 },
      { at: 0.24, frequency: 294, attack: 0.01, sustain: 0.22, release: 0.06, shape: 5, shapeCurve: 0.6, filter: -1500 },
    ],
  },
  "warn.laser": {
    level: 0.4,
    layers: [{ frequency: 300, attack: 0.9, release: 0.1, shape: 2, slide: 2, repeatTime: 0.04, tremolo: 0.5, filter: -3000 }],
  },
  "warn.rocket": {
    level: 0.4,
    layers: [0, 0.15, 0.3].map((at) => ({
      at,
      frequency: 1200,
      sustain: 0.05,
      release: 0.02,
      shape: 5,
      shapeCurve: 0.5,
      filter: -3500,
    })),
  },
  "warn.other": {
    level: 0.25,
    gap: 0.4,
    layers: [{ frequency: 700, sustain: 0.02, release: 0.06, shape: 1 }],
  },
  "enemy.shot": {
    level: 0.18,
    gap: 0.12,
    spread: 0.08,
    layers: [{ frequency: 260, release: 0.07, slide: -3, filter: -1500 }],
  },
  // Since 2026-11-28 about two pickups fall in the first 10 s (0.3–1.2 before): 0.5 → 0.42, shield 0.45 → 0.4.
  "power.up": {
    level: 0.42,
    layers: [784, 988, 1175].map((frequency, index) => ({
      at: index * 0.06,
      volume: 0.7,
      frequency,
      sustain: 0.03,
      release: 0.1,
      shape: 1,
    })),
  },
  "power.full": {
    level: 0.55,
    layers: [784, 988, 1175, 1568].map((frequency, index) => ({
      at: index * 0.05,
      volume: 0.7,
      frequency,
      sustain: 0.04,
      release: 0.14,
      shape: 1,
    })),
  },
  "power.down": {
    level: 0.35,
    layers: [
      { frequency: 784, sustain: 0.03, release: 0.1, shape: 1 },
      { at: 0.09, frequency: 587, sustain: 0.03, release: 0.14, shape: 1 },
    ],
  },
  // Power-ups of 2026-11-28: one short sign per kind, a little softer than the plain pickup.
  "power.wing": {
    level: 0.4,
    layers: [
      { frequency: 660, attack: 0.01, sustain: 0.05, release: 0.12, shape: 1, repeatTime: 0.04, tremolo: 0.5 },
      { at: 0.1, volume: 0.8, frequency: 990, attack: 0.01, sustain: 0.05, release: 0.16, shape: 1, repeatTime: 0.04, tremolo: 0.5 },
    ],
  },
  "power.pierce": {
    level: 0.38,
    layers: [{ frequency: 500, attack: 0.005, sustain: 0.04, release: 0.16, shape: 2, slide: 9, filter: -3800 }],
  },
  "power.homing": {
    level: 0.22,
    layers: [1320, 1760].map((frequency, index) => ({ at: index * 0.09, frequency, sustain: 0.03, release: 0.07, shape: 1 })),
  },
  "power.shock": {
    level: 0.5,
    layers: [
      { frequency: 110, attack: 0.005, sustain: 0.06, release: 0.45, slide: -0.6 },
      { volume: 0.5, frequency: 400, attack: 0.01, sustain: 0.04, release: 0.3, shape: 4, slide: -3, filter: -2500 },
    ],
  },
  "power.slow": {
    level: 0.32,
    layers: [{ frequency: 620, attack: 0.02, sustain: 0.1, release: 0.3, shape: 1, slide: -1.6, filter: -2500 }],
  },
  "power.double": {
    level: 0.24,
    layers: [
      { frequency: 1568, sustain: 0.02, release: 0.06, shape: 1 },
      { at: 0.07, frequency: 2093, sustain: 0.03, release: 0.18, shape: 1 },
    ],
  },
  "shield.up": {
    level: 0.4,
    layers: [{ frequency: 1200, attack: 0.02, sustain: 0.2, release: 0.3, repeatTime: 0.05, tremolo: 0.6, sustainVolume: 0.8 }],
  },
  "shield.break": {
    level: 0.55,
    layers: [
      { frequency: 2400, sustain: 0.02, release: 0.3, shape: 4, filter: 2000 },
      { volume: 0.5, frequency: 3000, release: 0.2 },
      { at: 0.05, volume: 0.4, frequency: 2200, release: 0.25 },
    ],
  },
  "angel.over": {
    level: 0.7,
    layers: [
      { frequency: 260, attack: 0.01, sustain: 0.05, release: 0.7, shape: 4, shapeCurve: 1.9, noise: 0.5, bitCrush: 0.6, filter: -2500 },
      { volume: 0.6, frequency: 800, sustain: 0.1, release: 0.6, shape: 2, slide: -2.5, filter: -3000 },
    ],
  },
});
