// Music player (spec 9): runs the sequencer against the audio clock, from every game frame and a
// 25 ms timer (frames stop in a background tab, the timer covers hitches), and plays the planned
// notes through audio/instruments.mjs. Song and mix changes go through the sequencer, so they land
// on the next bar line; the headphone filter (closed on the start screen, open in a run, snapping
// shut on a bail) acts at once.
import { playDrum, playNote } from "./instruments.mjs";
import { HEADPHONES } from "./mix.mjs";
import { Sequencer, TIMER_MS, stepSeconds } from "./sequencer.mjs";
import { SONGS } from "./songs/index.mjs";

const START_DELAY = 0.08;

export class MusicPlayer {
  constructor(engine) {
    this.engine = engine;
    this.sequencer = new Sequencer(SONGS);
    this.timer = null;
    this.filter = "menu";
    this.planned = 0;
  }

  get playing() {
    return this.sequencer.playing;
  }

  // Starts the song or, when music plays, switches at the next bar line.
  play(song, mix) {
    if (!this.engine.running) return;
    if (this.sequencer.playing) {
      this.sequencer.request({ song, mix });
      return;
    }
    this.sequencer.start({ song, mix, at: this.engine.now + START_DELAY });
    this.setEcho(song);
    this.timer ??= setInterval(() => this.pump(), TIMER_MS);
    this.pump();
  }

  setMix(mix) {
    this.sequencer.request({ mix });
  }

  setEcho(song) {
    const echo = this.engine.bus?.echo;
    if (echo) echo.delayTime.value = stepSeconds(SONGS[song]) * 3;
  }

  stop() {
    this.sequencer.stop();
    clearInterval(this.timer);
    this.timer = null;
    this.engine.halt(["music"]);
  }

  pump() {
    if (!this.sequencer.playing || !this.engine.running) return;
    const before = this.sequencer.song;
    const events = this.sequencer.schedule(this.engine.now);
    if (this.sequencer.song !== before) this.setEcho(this.sequencer.song);
    for (const event of events) this.render(event);
  }

  render(event) {
    const song = SONGS[event.song];
    this.planned += 1;
    if (event.voice === "drums") playDrum(this.engine, event, song.drumTone);
    else playNote(this.engine, event, song.voices[event.voice].timbre, stepSeconds(song));
  }

  // "menu" (closed), "open" (in a run) or "bail" (snaps shut, opens again).
  setFilter(state) {
    const { bus } = this.engine;
    if (!bus) return;
    const { frequency } = bus.headphones;
    const time = this.engine.now;
    frequency.cancelScheduledValues(time);
    frequency.setValueAtTime(frequency.value, time);
    if (state === "bail") {
      frequency.exponentialRampToValueAtTime(HEADPHONES.bail, time + HEADPHONES.close);
      frequency.exponentialRampToValueAtTime(HEADPHONES.open, time + HEADPHONES.close + HEADPHONES.reopen);
      this.filter = "open";
      return;
    }
    const target = state === "menu" ? HEADPHONES.menu : HEADPHONES.open;
    frequency.exponentialRampToValueAtTime(target, time + (state === "menu" ? 0.25 : 0.6));
    this.filter = state;
  }

  facts() {
    const { sequencer } = this;
    return {
      playing: sequencer.playing,
      song: sequencer.song,
      voices: sequencer.mix ? [...sequencer.mix.voices] : [],
      octave: sequencer.mix?.octave ?? 0,
      pending: sequencer.pending ? { ...sequencer.pending } : null,
      filter: this.filter,
      cutoff: this.engine.bus ? Math.round(this.engine.bus.headphones.frequency.value) : null,
      position: sequencer.position(this.engine.now),
      planned: this.planned,
    };
  }
}
