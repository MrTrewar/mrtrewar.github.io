// Plays the sound effects (spec 9, phase 6): rendered once per effect with ZzFX (audio/sfx-bank.mjs)
// into an AudioBuffer, then each play is one buffer source through the effects bus. The pitch
// spread comes from an own seeded stream (Math.random stays untouched); `gap` keeps fast repeats
// such as the angel's fire from piling up. warm() renders the rest in small steps after unlock.
import { EFFECTS, EFFECT_IDS, SAMPLE_RATE, renderEffect } from "./sfx-bank.mjs";

const WARM_STEP_MS = 40;

export class SoundEffects {
  constructor(engine) {
    this.engine = engine;
    this.buffers = new Map();
    this.lastPlayed = new Map();
    this.seed = 0x2545f491;
    this.warming = null;
  }

  random() {
    this.seed = (1664525 * this.seed + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  buffer(id) {
    if (this.buffers.has(id)) return this.buffers.get(id);
    const samples = renderEffect(EFFECTS[id]);
    const buffer = this.engine.context.createBuffer(1, samples.length, SAMPLE_RATE);
    buffer.getChannelData(0).set(samples);
    this.buffers.set(id, buffer);
    return buffer;
  }

  warm() {
    if (this.warming || !this.engine.context) return;
    const queue = EFFECT_IDS.filter((id) => !this.buffers.has(id));
    const next = () => {
      const id = queue.shift();
      if (!id) return;
      this.buffer(id);
      this.warming = setTimeout(next, WARM_STEP_MS);
    };
    this.warming = setTimeout(next, WARM_STEP_MS);
  }

  // options: rate (pitch factor), level (0..1 on top of the effect's own level), at (audio time).
  play(id, { rate = 1, level = 1, at = 0 } = {}) {
    const effect = EFFECTS[id];
    if (!effect || !this.engine.running) return false;
    const now = this.engine.now;
    if (effect.gap && now - (this.lastPlayed.get(id) ?? -1) < effect.gap) return false;
    this.lastPlayed.set(id, now);
    const { context, bus } = this.engine;
    const source = context.createBufferSource();
    source.buffer = this.buffer(id);
    const spread = effect.spread ? (this.random() * 2 - 1) * effect.spread : 0;
    source.playbackRate.value = rate * (1 + spread);
    const gain = context.createGain();
    gain.gain.value = level;
    source.connect(gain).connect(bus.effectsFade);
    source.start(Math.max(at, now));
    this.engine.track(source, "effects", [gain]);
    return true;
  }
}
