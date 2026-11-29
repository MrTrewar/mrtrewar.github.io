// Runs in the sound lab page (tools/audio/music-cost.mjs): plans and builds the notes of a piece
// frame by frame (as app/sound.mjs does every frame) and times each frame's music work.
import { AudioEngine } from "../../audio/engine.mjs";
import { playDrum, playNote } from "../../audio/instruments.mjs";
import { mixFor } from "../../audio/mix.mjs";
import { Sequencer, stepSeconds } from "../../audio/sequencer.mjs";
import { SONGS } from "../../audio/songs/index.mjs";

const FRAME = 1 / 60;

export function musicCost(song, seconds = 30) {
  const engine = new AudioEngine();
  engine.build();
  const sequencer = new Sequencer(SONGS);
  sequencer.start({ song, at: 0, mix: mixFor({ flowStage: 2, special: true }) });
  const times = [];
  let notes = 0;
  for (let now = 0; now < seconds; now += FRAME) {
    const started = performance.now();
    for (const event of sequencer.schedule(now)) {
      const data = SONGS[event.song];
      if (event.voice === "drums") playDrum(engine, event, data.drumTone);
      else playNote(engine, event, data.voices[event.voice].timbre, stepSeconds(data));
      notes++;
    }
    times.push(performance.now() - started);
  }
  engine.context.close();
  times.sort((a, b) => a - b);
  const at = (share) => times[Math.min(times.length - 1, Math.floor(times.length * share))];
  const total = times.reduce((sum, value) => sum + value, 0);
  return { song, notes, perSecond: total / seconds, p50: at(0.5), p95: at(0.95), max: times.at(-1) };
}
