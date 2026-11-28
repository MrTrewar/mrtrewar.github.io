// Step sequencer of the music (spec 9): plans the notes of the next LOOKAHEAD seconds against the
// audio clock (AudioContext.currentTime) whenever it is called (every frame and from a 25 ms
// timer). A note time is always origin + step × step length, never a running sum, so nothing
// drifts. Song and mix changes wait for the next bar line that is not planned yet. Pure: the clock
// comes in as a number, tested in Node (tools/audio-sequencer.test.mjs).
import { sameMix } from "./mix.mjs";

export const LOOKAHEAD = 0.12;
export const TIMER_MS = 25;

export const stepSeconds = (song) => 60 / song.bpm / song.stepsPerBeat;
export const barSeconds = (song) => stepSeconds(song) * song.barSteps;

export class Sequencer {
  constructor(songs) {
    this.songs = songs;
    this.segment = null;
    this.pending = null;
  }

  get playing() {
    return this.segment !== null;
  }

  get song() {
    return this.segment?.song.id ?? null;
  }

  get mix() {
    return this.segment?.mix ?? null;
  }

  // Starts a song with its first sixteenth at `at` (audio clock seconds).
  start({ song, at, mix }) {
    this.segment = { song: this.songs[song], origin: at, cursor: 0, mix };
    this.pending = null;
  }

  stop() {
    this.segment = null;
    this.pending = null;
  }

  // { song?, mix? }: takes effect at the next bar line still to be planned.
  request(change) {
    if (!this.segment) return;
    const pending = { ...this.pending, ...change };
    const { song, mix } = this.segment;
    const sameSong = !pending.song || pending.song === song.id;
    const unchanged = sameSong && (!pending.mix || sameMix(pending.mix, mix));
    this.pending = unchanged ? null : pending;
  }

  timeOf(step) {
    return this.segment.origin + step * stepSeconds(this.segment.song);
  }

  // Bar index and sixteenth inside the bar at the audio time `now` (for the sound lab).
  position(now) {
    if (!this.segment) return null;
    const { song, origin } = this.segment;
    const step = Math.max(0, Math.floor((now - origin) / stepSeconds(song)));
    return { song: song.id, bar: Math.floor(step / song.barSteps), step: step % song.barSteps };
  }

  applyPending() {
    const { song, mix } = this.pending;
    const at = this.timeOf(this.segment.cursor);
    this.pending = null;
    if (song && song !== this.segment.song.id) {
      this.segment = { song: this.songs[song], origin: at, cursor: 0, mix: mix ?? this.segment.mix };
      return;
    }
    if (mix) this.segment.mix = mix;
  }

  // Notes from now to now + horizon, each once: [{ time, voice, bar, step, song, ... }].
  schedule(now, horizon = LOOKAHEAD) {
    const events = [];
    if (!this.segment) return events;
    // Steps the clock has passed (a stalled timer) are dropped, the grid stays.
    const late = Math.ceil((now - this.segment.origin) / stepSeconds(this.segment.song) - 1e-9);
    if (late > this.segment.cursor) this.segment.cursor = late;
    while (this.timeOf(this.segment.cursor) < now + horizon) {
      const { song, cursor } = this.segment;
      if (this.pending && cursor % song.barSteps === 0) {
        this.applyPending();
        continue;
      }
      this.emit(events);
      this.segment.cursor += 1;
    }
    return events;
  }

  emit(events) {
    const { song, cursor, mix } = this.segment;
    const time = this.timeOf(cursor);
    const bar = Math.floor(cursor / song.barSteps);
    const step = cursor % song.barSteps;
    for (const note of song.grid[cursor % song.loopSteps]) {
      if (!mix.voices.includes(note.voice)) continue;
      const lifted =
        note.voice === "lead" && mix.octave ? { midi: note.midi + 12 * mix.octave } : null;
      events.push({ ...note, ...lifted, time, bar, step, song: song.id });
    }
  }
}
