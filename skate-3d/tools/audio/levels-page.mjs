// Runs in the sound lab page (tools/audio/levels.mjs): renders the pieces and effects through the
// game's own mix in an OfflineAudioContext and measures peak and loudness (RMS over 50 ms windows),
// plain and A-weighted (tools/audio/loudness.mjs), plus the stream of the angel's fire per rate.
import { POWER } from "../../angel/constants.mjs";
import { AudioEngine } from "../../audio/engine.mjs";
import { firePitch, fireTick } from "../../audio/fire-sound.mjs";
import { playDrum, playNote } from "../../audio/instruments.mjs";
import { mixFor } from "../../audio/mix.mjs";
import { Sequencer, stepSeconds } from "../../audio/sequencer.mjs";
import { EFFECT_IDS } from "../../audio/sfx-bank.mjs";
import { SoundEffects } from "../../audio/sfx.mjs";
import { SONGS } from "../../audio/songs/index.mjs";
import { aWeighted, decibel, rms } from "./loudness.mjs";

const RATE = 44100;
const VOLUMES = Object.freeze({ effects: 0.8, music: 0.6 });
const FIRE_SECONDS = 4;

function offlineEngine(seconds) {
  const engine = new AudioEngine({ createContext: () => new OfflineAudioContext(1, Math.ceil(seconds * RATE), RATE) });
  engine.volumes = { ...VOLUMES };
  engine.build();
  engine.bus.headphones.frequency.value = 16000;
  return engine;
}

function windows(data) {
  const size = Math.floor(0.05 * RATE);
  const loudness = [];
  for (let start = 0; start + size <= data.length; start += size) loudness.push(rms(data.subarray(start, start + size)));
  loudness.sort((a, b) => a - b);
  const loud = loudness.filter((value) => value > 1e-4);
  const p95 = loud.length ? loud[Math.floor(loud.length * 0.95)] : 0;
  const mean = loud.length ? Math.sqrt(loud.reduce((sum, value) => sum + value * value, 0) / loud.length) : 0;
  return { rms: decibel(mean), p95: decibel(p95) };
}

function measure(buffer, from = 0) {
  const data = buffer.getChannelData(0).subarray(Math.floor(from * RATE));
  let peak = 0;
  for (const value of data) peak = Math.max(peak, Math.abs(value));
  return { peak: decibel(peak), ...windows(data), weighted: windows(aWeighted(data, RATE)).rms };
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

// The angel's fire as the game plays it (audio/fire-sound.mjs), per rate level: level of the whole
// stream, pauses included, plain and A-weighted, and the ticks per second.
export async function fireLevels() {
  const rows = [];
  for (const [level, interval] of POWER.rateIntervals.entries()) {
    const engine = offlineEngine(FIRE_SECONDS);
    const effects = new SoundEffects(engine);
    let ticks = 0;
    for (let volley = 1; volley * interval < FIRE_SECONDS - 0.2; volley++) {
      const gainValue = fireTick(volley, interval);
      if (!gainValue) continue;
      ticks++;
      const source = engine.context.createBufferSource();
      source.buffer = effects.buffer("fire");
      source.playbackRate.value = firePitch(interval);
      const gain = engine.context.createGain();
      gain.gain.value = gainValue;
      source.connect(gain).connect(engine.bus.effectsFade);
      source.start(volley * interval);
    }
    const data = (await engine.context.startRendering()).getChannelData(0);
    let peak = 0;
    for (const value of data) peak = Math.max(peak, Math.abs(value));
    rows.push({ level, interval, perSecond: ticks / (FIRE_SECONDS - 0.2), peak: decibel(peak), stream: decibel(rms(data)), weighted: decibel(rms(aWeighted(data, RATE))) });
  }
  return rows;
}
