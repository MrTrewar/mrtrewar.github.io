// Sound effects of the skate run (spec 9, phase 6) as ZzFX parameters (vendor/zzfx.mjs), written
// as named fields. A sound is one or more layers ({ at } shifts a layer in seconds); `level` is
// the loudness after normalising, `gap` the shortest time between two plays, `spread` the random
// pitch range (playback rate ±). Shapes: 0 sine, 1 triangle, 2 saw, 4 noise, 5 square.
// Filter: below 0 low-pass, above 0 high-pass (Hz). Slide: Hz change ≈ 500 × slide × seconds.
export const SKATE_SFX = Object.freeze({
  jump: {
    level: 0.55,
    spread: 0.05,
    layers: [{ frequency: 900, sustain: 0.01, release: 0.07, shape: 1, slide: -19, noise: 0.8, filter: -3000 }],
  },
  "land.clean": {
    level: 0.5,
    spread: 0.06,
    layers: [{ frequency: 130, sustain: 0.02, release: 0.12, slide: -1, noise: 0.6, sustainVolume: 0.7, filter: -900 }],
  },
  "land.perfect": {
    level: 0.6,
    layers: [
      { frequency: 130, sustain: 0.02, release: 0.12, slide: -1, noise: 0.6, sustainVolume: 0.7, filter: -900 },
      { at: 0.02, volume: 0.5, frequency: 1046, sustain: 0.04, release: 0.25, shape: 1, pitchJump: 523, pitchJumpTime: 0.05 },
    ],
  },
  "land.sketchy": {
    level: 0.55,
    spread: 0.05,
    layers: [
      { frequency: 130, sustain: 0.02, release: 0.1, slide: -1, noise: 0.6, filter: -900 },
      { at: 0.03, volume: 0.6, frequency: 240, sustain: 0.05, release: 0.14, shape: 2, noise: 1.5, repeatTime: 0.03, tremolo: 0.5, filter: -1600 },
    ],
  },
  bail: {
    level: 0.65,
    layers: [
      { frequency: 300, sustain: 0.1, release: 0.3, shape: 2, slide: -1.2, noise: 2, bitCrush: 0.1, sustainVolume: 0.8, filter: -1800 },
    ],
  },
  "grind.start": {
    level: 0.5,
    spread: 0.04,
    layers: [{ frequency: 1100, sustain: 0.01, release: 0.12, shape: 5, shapeCurve: 0.5, noise: 0.3, filter: 1500 }],
  },
  "rail.end": {
    level: 0.32,
    gap: 0.1,
    layers: [{ frequency: 1800, release: 0.04 }],
  },
  push: {
    level: 0.4,
    gap: 0.15,
    spread: 0.08,
    layers: [{ frequency: 400, attack: 0.01, sustain: 0.02, release: 0.1, shape: 4, sustainVolume: 0.8, filter: -1400 }],
  },
  brake: {
    level: 0.4,
    gap: 0.2,
    layers: [{ frequency: 900, attack: 0.01, sustain: 0.15, release: 0.2, shape: 4, slide: -2, sustainVolume: 0.7, filter: -2200 }],
  },
  "trick.lock": {
    level: 0.35,
    gap: 0.05,
    layers: [{ frequency: 1400, release: 0.05, shape: 1 }],
  },
  bank: {
    level: 0.5,
    layers: [{ frequency: 1046, sustain: 0.05, release: 0.22, shape: 1, shapeCurve: 1.6, pitchJump: 523, pitchJumpTime: 0.06, sustainVolume: 0.8 }],
  },
  // Round 2: 0.45 → 0.36, so it is no louder (A-weighted) than "flow.down".
  "flow.up": {
    level: 0.36,
    layers: [{ frequency: 440, attack: 0.02, sustain: 0.08, release: 0.18, shape: 2, slide: 6, repeatTime: 0.09, sustainVolume: 0.7, filter: -3000 }],
  },
  "flow.down": {
    level: 0.35,
    layers: [{ frequency: 600, attack: 0.01, sustain: 0.06, release: 0.2, shape: 1, slide: -3, sustainVolume: 0.6, filter: -2000 }],
  },
  special: {
    level: 0.6,
    layers: [523, 659, 784, 1046].map((frequency, index) => ({
      at: index * 0.07,
      volume: 0.5,
      frequency,
      attack: 0.02,
      sustain: 0.3,
      release: 0.4,
      shape: 2,
      repeatTime: 0.07,
      tremolo: 0.3,
      filter: -4000,
    })),
  },
  gate: {
    level: 0.55,
    layers: [
      { frequency: 200, attack: 0.15, sustain: 0.1, release: 0.4, shape: 4, slide: 4, filter: -2500 },
      { at: 0.12, volume: 0.6, frequency: 660, sustain: 0.02, release: 0.9 },
      { at: 0.12, volume: 0.4, frequency: 990, sustain: 0.02, release: 0.7 },
    ],
  },
  crash: {
    level: 0.75,
    layers: [
      { frequency: 260, attack: 0.01, sustain: 0.05, release: 0.7, shape: 4, shapeCurve: 1.9, noise: 0.5, bitCrush: 0.6, filter: -2500 },
      { frequency: 70, sustain: 0.05, release: 0.4, slide: -0.6 },
    ],
  },
  aftershock: {
    level: 0.45,
    gap: 0.1,
    spread: 0.1,
    layers: [{ frequency: 400, attack: 0.01, release: 0.3, shape: 4, shapeCurve: 1.9, noise: 0.5, bitCrush: 0.5, filter: -2500 }],
  },
  gap: {
    level: 0.4,
    layers: [{ frequency: 1318, sustain: 0.02, release: 0.12, shape: 1 }],
  },
  bump: {
    level: 0.5,
    layers: [{ frequency: 160, sustain: 0.02, release: 0.1, shape: 1, slide: -1, noise: 1, sustainVolume: 0.8, filter: -1200 }],
  },
  bounce: {
    level: 0.5,
    layers: [{ frequency: 180, attack: 0.01, sustain: 0.06, release: 0.24, slide: 3.5, sustainVolume: 0.8 }],
  },
  beat: {
    level: 0.45,
    layers: [{ frequency: 784, sustain: 0.03, release: 0.12, shape: 1, pitchJump: 392, pitchJumpTime: 0.04 }],
  },
  cassette: {
    level: 0.5,
    layers: [659, 784, 988, 1318].map((frequency, index) => ({
      at: index * 0.06,
      volume: 0.6,
      frequency,
      sustain: 0.03,
      release: 0.14,
      shape: 1,
    })),
  },
  menu: {
    level: 0.3,
    gap: 0.04,
    layers: [{ frequency: 1200, release: 0.03, shape: 1 }],
  },
});
