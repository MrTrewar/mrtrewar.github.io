// Songs are data (audio/songs/*.mjs): tempo, scale, root, one line per bar and voice. compileSong
// turns them into a grid of note events per step of the loop (a sixteenth, or a triplet eighth in
// the 12/8 pieces with three steps per beat); lines shorter than the song repeat (bar mod lines). Pure, tested in Node (tools/audio-songs.test.mjs).
import { midiOf, parseHits, parseLine } from "../notation.mjs";

export const SCALES = Object.freeze({
  dorian: Object.freeze([0, 2, 3, 5, 7, 9, 10]),
  aeolian: Object.freeze([0, 2, 3, 5, 7, 8, 10]),
  phrygian: Object.freeze([0, 1, 3, 5, 7, 8, 10]),
  // Phrygian with a major third: the step of three semitones between the second and third note.
  phrygianDominant: Object.freeze([0, 1, 4, 5, 7, 8, 10]),
  lydian: Object.freeze([0, 2, 4, 6, 7, 9, 11]),
});

export const VOICES = Object.freeze(["drums", "bass", "pad", "lead"]);
export const DRUMS = Object.freeze(["kick", "snare", "hat"]);
// A pad chord is the triad on its degree inside the scale.
const TRIAD = Object.freeze([0, 2, 4]);

export const barStepsOf = (song) => song.stepsPerBeat * song.beatsPerBar;

const lineOf = (lines, bar) => lines[bar % lines.length];

function drumEvents(song, bar) {
  const { drums } = song.voices;
  return DRUMS.flatMap((drum) =>
    parseHits(lineOf(drums[drum], bar)).map(({ step, soft }) => ({
      step,
      voice: "drums",
      drum: drum === "hat" && soft ? "open" : drum,
      soft: drum !== "hat" && soft,
    })),
  );
}

function melodicEvents(song, voice, bar) {
  const { octave, lines } = song.voices[voice];
  const root = song.root + 12 * octave;
  const scale = SCALES[song.scale];
  return parseLine(lineOf(lines, bar)).map(({ step, degree, steps }) =>
    voice === "pad"
      ? {
          step,
          voice,
          steps,
          midis: TRIAD.map((third) => midiOf(degree + third, scale, root)),
        }
      : { step, voice, steps, midi: midiOf(degree, scale, root) },
  );
}

export function compileSong(song) {
  const barSteps = barStepsOf(song);
  const loopSteps = barSteps * song.bars;
  const grid = Array.from({ length: loopSteps }, () => []);
  for (let bar = 0; bar < song.bars; bar++) {
    const events = [
      ...drumEvents(song, bar),
      ...["bass", "pad", "lead"].flatMap((voice) => melodicEvents(song, voice, bar)),
    ];
    for (const { step, ...event } of events) grid[bar * barSteps + step].push(Object.freeze(event));
  }
  return Object.freeze({ ...song, barSteps, loopSteps, grid: Object.freeze(grid) });
}
