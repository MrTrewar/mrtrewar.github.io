// Loudness helpers for the sound tools and tests (phase 6, round 2): level in dB of a sample
// buffer, plain and A-weighted. The A-weighting follows IEC 61672 (poles at 20.6 Hz ×2, 107.7 Hz,
// 737.9 Hz and 12 194 Hz ×2), built from first-order sections by the bilinear transform and set
// to 0 dB at 1 kHz. It shows what the ear and a phone speaker make of a sound: a 130 Hz landing
// thump loses about 16 dB, a 1.5 kHz tick nothing. Pure, runs in Node and in the browser.
const POLES = Object.freeze({
  high: [20.598997, 20.598997, 107.65265, 737.86223],
  low: [12194.217, 12194.217],
});
const REFERENCE = 1000;

// First-order section s/(s+w) (high-pass) or w/(s+w) (low-pass) as { b0, b1, a1 }.
function section(frequency, rate, highPass) {
  const omega = 2 * Math.PI * frequency;
  const k = 2 * rate;
  const b0 = (highPass ? k : omega) / (k + omega);
  return { b0, b1: highPass ? -b0 : b0, a1: (omega - k) / (k + omega) };
}

const sectionsFor = (rate) => [
  ...POLES.high.map((frequency) => section(frequency, rate, true)),
  ...POLES.low.map((frequency) => section(frequency, rate, false)),
];

function runSections(samples, sections) {
  const out = Float64Array.from(samples);
  for (const { b0, b1, a1 } of sections) {
    let lastIn = 0;
    let lastOut = 0;
    for (let index = 0; index < out.length; index++) {
      const value = b0 * out[index] + b1 * lastIn - a1 * lastOut;
      lastIn = out[index];
      lastOut = value;
      out[index] = value;
    }
  }
  return out;
}

const gains = new Map();

// Gain that brings a 1 kHz sine through the sections back to its level.
function referenceGain(rate) {
  if (gains.has(rate)) return gains.get(rate);
  const sine = Float64Array.from({ length: rate }, (_, index) =>
    Math.sin((2 * Math.PI * REFERENCE * index) / rate),
  );
  const settled = runSections(sine, sectionsFor(rate)).subarray(rate / 2);
  const gain = rms(sine.subarray(rate / 2)) / rms(settled);
  gains.set(rate, gain);
  return gain;
}

export function rms(samples) {
  let sum = 0;
  for (const value of samples) sum += value * value;
  return samples.length ? Math.sqrt(sum / samples.length) : 0;
}

export const decibel = (value) => (value > 0 ? 20 * Math.log10(value) : -120);

export function aWeighted(samples, rate) {
  const gain = referenceGain(rate);
  return runSections(samples, sectionsFor(rate)).map((value) => value * gain);
}

// Level of the sounding part of a buffer: RMS over the 50 ms windows above −80 dB (a single
// effect), the same measure tools/audio/levels-page.mjs uses.
export function soundingLevel(samples, rate) {
  const size = Math.floor(0.05 * rate);
  const loud = [];
  for (let start = 0; start + size <= samples.length; start += size) {
    const value = rms(samples.subarray(start, start + size));
    if (value > 1e-4) loud.push(value);
  }
  if (!loud.length) return decibel(rms(samples));
  return decibel(
    Math.sqrt(
      loud.reduce((sum, value) => sum + value * value, 0) / loud.length,
    ),
  );
}

// Level of a whole buffer, pauses included (a stream of ticks as the ear sums it up).
export const streamLevel = (samples) => decibel(rms(samples));
