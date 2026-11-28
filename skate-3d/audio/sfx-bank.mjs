// Renders the sound effects (audio/sfx-skate.mjs, audio/sfx-angel.mjs) into sample buffers with
// ZzFX: layers mixed at their offset, peak normalised to 1, then scaled by the effect's level.
// Pure (no Web Audio), tested in Node; audio/sfx.mjs copies the samples into AudioBuffers.
import { ZZFX } from "../vendor/zzfx.mjs";
import { ANGEL_SFX } from "./sfx-angel.mjs";
import { SKATE_SFX } from "./sfx-skate.mjs";

export const SAMPLE_RATE = ZZFX.sampleRate;

export const EFFECTS = Object.freeze({ ...SKATE_SFX, ...ANGEL_SFX });
export const EFFECT_IDS = Object.freeze(Object.keys(EFFECTS));

// Order of the ZzFX parameters; randomness stays 0 (the pitch spread comes from audio/sfx.mjs).
const PARAMETERS = Object.freeze([
  "volume", "randomness", "frequency", "attack", "sustain", "release", "shape", "shapeCurve",
  "slide", "deltaSlide", "pitchJump", "pitchJumpTime", "repeatTime", "noise", "modulation",
  "bitCrush", "delay", "sustainVolume", "decay", "tremolo", "filter",
]);

export const zzfxParameters = (layer) =>
  PARAMETERS.map((name) => (name === "randomness" ? 0 : layer[name]));

export function renderEffect(effect) {
  const parts = effect.layers.map((layer) => ({
    offset: Math.round((layer.at ?? 0) * SAMPLE_RATE),
    samples: ZZFX.buildSamples(...zzfxParameters(layer)),
  }));
  const length = Math.max(...parts.map((part) => part.offset + part.samples.length));
  const mixed = new Float32Array(length);
  for (const { offset, samples } of parts)
    for (let index = 0; index < samples.length; index++) mixed[offset + index] += samples[index];
  let peak = 0;
  for (const value of mixed) peak = Math.max(peak, Math.abs(value));
  const scale = peak > 0 ? effect.level / peak : 0;
  for (let index = 0; index < length; index++) mixed[index] *= scale;
  return mixed;
}
