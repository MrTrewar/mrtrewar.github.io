// Audio context and mix (spec 9, phase 6). The context is only created inside a user gesture
// (unlock), so no page makes a sound before the first tap or key. Mix: effects bus and music bus
// (four voice buses → headphone low-pass → music volume) into a master with a soft limiter. Every
// started source is tracked, so pause, a hidden tab, a crash or the angel transition stop all of
// them (halt) and tests can count what still plays. iOS: the "ambient" audio session keeps the
// ringer switch; an interrupted context is resumed on the next gesture.
const VOICE_LEVELS = Object.freeze({ drums: 0.9, bass: 1, pad: 1, lead: 1 });
// Measured with tools/audio/levels.mjs: music about 3 dB under the effects at the default volumes.
const BASE = Object.freeze({ effects: 0.9, music: 0.45 });
const FADE = 0.03;
const NOISE_SECONDS = 2;
const SUSPEND_AFTER_MS = 90;

// A short glide to a new level; earlier automation is cleared, so fast slider moves do not queue.
function glide(param, value, time) {
  param.cancelScheduledValues(time);
  param.setValueAtTime(param.value, time);
  param.setTargetAtTime(value, time, 0.02);
}

function createDefaultContext() {
  const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
  return Context ? new Context({ latencyHint: "interactive" }) : null;
}

// Seeded white noise: Math.random stays untouched (seeded captures).
function fillNoise(data) {
  let state = 0x9e3779b9;
  for (let index = 0; index < data.length; index++) {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    data[index] = ((state >>> 0) / 4294967296) * 2 - 1;
  }
}

export class AudioEngine {
  constructor({ createContext = createDefaultContext } = {}) {
    this.createContext = createContext;
    this.context = null;
    this.bus = null;
    this.active = new Set();
    this.volumes = { effects: 0.8, music: 0.6 };
    this.interrupted = false;
    this.started = 0;
  }

  get running() {
    return this.context?.state === "running";
  }

  get now() {
    return this.context?.currentTime ?? 0;
  }

  // Call from a user gesture: creates the context once and resumes it.
  async unlock() {
    if (!this.context) this.build();
    const { context } = this;
    if (!context) return false;
    clearTimeout(this.suspending);
    if (context.state !== "running") {
      try {
        await context.resume();
      } catch {
        return false;
      }
    }
    this.interrupted = false;
    return this.running;
  }

  build() {
    try {
      this.context = this.createContext();
    } catch {
      this.context = null;
    }
    if (!this.context) return;
    try {
      // Safari 16.4+: keep the default that respects the ringer switch (spec 9).
      if (globalThis.navigator?.audioSession) navigator.audioSession.type = "ambient";
    } catch {
      // not supported: the browser default applies
    }
    this.buildMix();
    this.context.onstatechange = () => {
      if (this.context.state === "interrupted") this.interrupted = true;
    };
  }

  buildMix() {
    const context = this.context;
    const gain = (value, target) => {
      const node = context.createGain();
      node.gain.value = value;
      if (target) node.connect(target);
      return node;
    };
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -6;
    limiter.knee.value = 6;
    limiter.ratio.value = 8;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.2;
    limiter.connect(context.destination);
    const master = gain(1, limiter);
    const effects = gain(this.volumes.effects * BASE.effects, master);
    const effectsFade = gain(1, effects);
    const music = gain(this.volumes.music * BASE.music, master);
    const headphones = context.createBiquadFilter();
    headphones.type = "lowpass";
    headphones.frequency.value = 650;
    headphones.Q.value = 0.8;
    headphones.connect(music);
    const musicFade = gain(1, headphones);
    const voices = Object.fromEntries(
      Object.entries(VOICE_LEVELS).map(([name, level]) => [name, gain(level, musicFade)]),
    );
    const echo = context.createDelay(1);
    const feedback = gain(0.32, echo);
    echo.connect(feedback);
    echo.connect(voices.lead);
    const noise = context.createBuffer(1, context.sampleRate * NOISE_SECONDS, context.sampleRate);
    fillNoise(noise.getChannelData(0));
    this.bus = { master, effects, effectsFade, music, headphones, musicFade, voices, echo, noise };
  }

  setVolumes({ effects = this.volumes.effects, music = this.volumes.music }) {
    this.volumes = { effects, music };
    if (!this.bus) return;
    glide(this.bus.effects.gain, effects * BASE.effects, this.now);
    glide(this.bus.music.gain, music * BASE.music, this.now);
  }

  // group: "effects", "loops" or "music"; nodes are disconnected once the source has ended.
  track(source, group, nodes = []) {
    const entry = { source, group, nodes };
    this.active.add(entry);
    this.started += 1;
    source.onended = () => this.release(entry);
    return entry;
  }

  release(entry) {
    if (!this.active.delete(entry)) return;
    for (const node of [entry.source, ...entry.nodes]) node.disconnect();
  }

  count(group) {
    let count = 0;
    for (const entry of this.active) if (!group || entry.group === group) count++;
    return count;
  }

  // Stops every source of the groups after a short fade (no click); later sounds play normally.
  // Loops fade on their own gains (audio/loops.mjs). Sources release themselves on "ended".
  halt(groups = ["effects", "loops", "music"]) {
    if (!this.context) return;
    const time = this.now;
    const fades = [];
    if (groups.includes("music")) fades.push(this.bus.musicFade.gain);
    if (groups.includes("effects")) fades.push(this.bus.effectsFade.gain);
    for (const param of fades) {
      param.cancelScheduledValues(time);
      param.setValueAtTime(param.value, time);
      param.linearRampToValueAtTime(0, time + FADE);
      param.setValueAtTime(1, time + FADE * 2);
    }
    for (const entry of [...this.active]) {
      if (!groups.includes(entry.group)) continue;
      try {
        entry.source.stop(time + FADE);
      } catch {
        // already stopped: its "ended" releases it
      }
    }
  }

  // Hidden tab or sound off: stop everything, then suspend once the fade has played (a suspended
  // clock would hold the stops forever); whatever is left is released then.
  suspend() {
    if (!this.context) return;
    this.halt();
    clearTimeout(this.suspending);
    this.suspending = setTimeout(() => {
      for (const entry of [...this.active]) this.release(entry);
      if (this.context.state === "running") this.context.suspend().catch(() => {});
    }, SUSPEND_AFTER_MS);
  }
}
