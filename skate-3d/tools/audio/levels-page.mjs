// Runs in the sound lab page (tools/audio/levels.mjs): renders the pieces and effects through the
// game's own mix in an OfflineAudioContext and measures peak and loudness (RMS over 50 ms windows).
import { AudioEngine } from "../../audio/engine.mjs";
import { playDrum, playNote } from "../../audio/instruments.mjs";
import { mixFor } from "../../audio/mix.mjs";
import { Sequencer, stepSeconds } from "../../audio/sequencer.mjs";
import { EFFECT_IDS } from "../../audio/sfx-bank.mjs";
import { SoundEffects } from "../../audio/sfx.mjs";
import { SONGS } from "../../audio/songs/index.mjs";

const RATE = 44100;
const VOLUMES = Object.freeze({ effects: 0.8, music: 0.6 });

function offlineEngine(seconds) {
  const engine = new AudioEngine({ createContext: () => new OfflineAudioContext(1, Math.ceil(seconds * RATE), RATE) });
  engine.volumes = { ...VOLUMES };
  engine.build();
  engine.bus.headphones.frequency.value = 16000;
  return engine;
}

const decibel = (value) => (value > 0 ? 20 * Math.log10(value) : -120);

function measure(buffer, from = 0) {
  const data = buffer.getChannelData(0).subarray(Math.floor(from * RATE));
  const window = Math.floor(0.05 * RATE);
  const loudness = [];
  let peak = 0;
  for (let start = 0; start + window <= data.length; start += window) {
    let sum = 0;
    for (let index = start; index < start + window; index++) {
      sum += data[index] * data[index];
      peak = Math.max(peak, Math.abs(data[index]));
    }
    loudness.push(Math.sqrt(sum / window));
  }
  loudness.sort((a, b) => a - b);
  const loud = loudness.filter((value) => value > 1e-4);
  const p95 = loud.length ? loud[Math.floor(loud.length * 0.95)] : 0;
  const mean = loud.length ? Math.sqrt(loud.reduce((sum, value) => sum + value * value, 0) / loud.length) : 0;
  return { peak: decibel(peak), rms: decibel(mean), p95: decibel(p95) };
}

export async function songLevels(song, options, seconds = 12) {
  const engine = offlineEngine(seconds);
  const sequencer = new Sequencer(SONGS);
  sequencer.start({ song, at: 0, mix: mixFor(options) });
  engine.bus.echo.delayTime.value = stepSeconds(SONGS[song]) * 3;
  for (const event of sequencer.schedule(0, seconds - 0.5)) {
    const data = SONGS[event.song];
    if (event.voice === "drums") playDrum(engine, event, data.drumTone);
    else playNote(engine, event, data.voices[event.voice].timbre, stepSeconds(data));
  }
  return measure(await engine.context.startRendering(), 1);
}

export async function effectLevels() {
  const result = {};
  for (const id of EFFECT_IDS) {
    const engine = offlineEngine(1.8);
    const effects = new SoundEffects(engine);
    const source = engine.context.createBufferSource();
    source.buffer = effects.buffer(id);
    source.connect(engine.bus.effectsFade);
    source.start(0.05);
    result[id] = measure(await engine.context.startRendering());
  }
  return result;
}
