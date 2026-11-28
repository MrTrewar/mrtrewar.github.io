// The four voices of the music as Web Audio nodes, one short graph per planned note
// (audio/sequencer.mjs): drums from the shared noise buffer and a pitched sine kick, bass and lead
// as one oscillator through a low-pass, the pad as a detuned pair per chord note. Each graph stops
// itself after its note and is tracked by the engine ("music"), so halt() silences planned notes.
import { frequencyOf } from "./notation.mjs";

const SILENT = 0.0001;

function envelope(gain, time, { attack, hold, release, level }) {
  gain.gain.setValueAtTime(SILENT, time);
  gain.gain.linearRampToValueAtTime(level, time + attack);
  gain.gain.setValueAtTime(level, time + attack + hold);
  gain.gain.exponentialRampToValueAtTime(SILENT, time + attack + hold + release);
  return time + attack + hold + release;
}

function noiseHit(engine, { time, filter, frequency, length, level, voice }) {
  const { context, bus } = engine;
  const source = context.createBufferSource();
  source.buffer = bus.noise;
  const shape = context.createBiquadFilter();
  shape.type = filter;
  shape.frequency.value = frequency;
  const gain = context.createGain();
  source.connect(shape).connect(gain).connect(bus.voices[voice]);
  const end = envelope(gain, time, { attack: 0.001, hold: 0, release: length, level });
  // Different spots of the noise buffer, so hits do not sound identical.
  source.start(time, (time * 7.31) % 1.5);
  source.stop(end + 0.01);
  engine.track(source, "music", [shape, gain]);
}

function tone(engine, { time, wave, frequency, to, glide, length, level, voice }) {
  const { context, bus } = engine;
  const oscillator = context.createOscillator();
  oscillator.type = wave;
  oscillator.frequency.setValueAtTime(frequency, time);
  if (to) oscillator.frequency.exponentialRampToValueAtTime(to, time + glide);
  const gain = context.createGain();
  oscillator.connect(gain).connect(bus.voices[voice]);
  const end = envelope(gain, time, { attack: 0.002, hold: 0, release: length, level });
  oscillator.start(time);
  oscillator.stop(end + 0.01);
  engine.track(oscillator, "music", [gain]);
}

export function playDrum(engine, event, drumTone) {
  const { time, drum, soft } = event;
  const level = soft ? 0.35 : 1;
  if (drum === "kick") {
    const from = drumTone.kick;
    tone(engine, { time, wave: "sine", frequency: from, to: 45, glide: 0.12, length: 0.22, level: 0.9 * level, voice: "drums" });
    return;
  }
  if (drum === "snare") {
    noiseHit(engine, { time, filter: "bandpass", frequency: drumTone.snare, length: 0.14, level: 0.55 * level, voice: "drums" });
    tone(engine, { time, wave: "triangle", frequency: 190, length: 0.07, level: 0.3 * level, voice: "drums" });
    return;
  }
  const open = drum === "open";
  noiseHit(engine, {
    time,
    filter: "highpass",
    frequency: drumTone.hat,
    length: open ? 0.16 : drumTone.hatLength,
    level: open ? 0.22 : 0.18,
    voice: "drums",
  });
}

function filtered(engine, { time, end, cutoff, peak, voice, send }) {
  const { context, bus } = engine;
  const filter = context.createBiquadFilter();
  filter.type = "lowpass";
  filter.Q.value = 2;
  filter.frequency.setValueAtTime(peak ?? cutoff, time);
  if (peak) filter.frequency.exponentialRampToValueAtTime(cutoff, Math.min(end, time + 0.12));
  const gain = context.createGain();
  filter.connect(gain).connect(bus.voices[voice]);
  if (send) {
    const echo = context.createGain();
    echo.gain.value = send;
    gain.connect(echo).connect(bus.echo);
    return { filter, gain, extra: [echo] };
  }
  return { filter, gain, extra: [] };
}

// event: { time, voice, midi | midis, steps }; step: seconds per sixteenth.
export function playNote(engine, event, timbre, step) {
  const { context } = engine;
  const { time, voice } = event;
  const pad = voice === "pad";
  const attack = timbre.attack ?? 0.005;
  const release = pad ? 0.35 : 0.06;
  const hold = Math.max(0.01, event.steps * step - attack - (pad ? 0 : release));
  const end = time + attack + hold + release;
  const { filter, gain, extra } = filtered(engine, {
    time,
    end,
    cutoff: timbre.cutoff,
    peak: timbre.peak,
    voice,
    send: timbre.echo,
  });
  envelope(gain, time, { attack, hold, release, level: timbre.level });
  const notes = event.midis ?? [event.midi];
  const detunes = pad ? [-(timbre.detune ?? 6), timbre.detune ?? 6] : [0];
  const oscillators = notes.flatMap((midi) =>
    detunes.map((detune) => {
      const oscillator = context.createOscillator();
      oscillator.type = timbre.wave;
      oscillator.frequency.value = frequencyOf(midi);
      oscillator.detune.value = detune;
      oscillator.connect(filter);
      oscillator.start(time);
      oscillator.stop(end + 0.02);
      return oscillator;
    }),
  );
  // One tracked entry per oscillator; the shared filter and gain go with the last one.
  oscillators.forEach((oscillator, index) =>
    engine.track(oscillator, "music", index === oscillators.length - 1 ? [filter, gain, ...extra] : []),
  );
}
