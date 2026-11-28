// Notation of the songs (audio/songs/): one string per bar and voice, one character per step: 16
// sixteenths in 4/4, 12 triplet eighths in the 12/8 pieces. Melodic lines: a scale degree starts
// a note, "-" holds it, "." rests.
// Degrees: A … G = −7 … −1 (the octave below), 0 … 9 and a … f = 0 … 15. Drum lines: "x" hit,
// "o" soft hit (on the hat line: open hat), "." nothing. Pure, no Web Audio, tested in Node.
const DEGREE_CHARS = "ABCDEFG0123456789abcdef";
const DEGREE_OFFSET = 7;

export const HOLD = "-";
export const REST = ".";

export function degreeOf(char) {
  const index = DEGREE_CHARS.indexOf(char);
  return index < 0 ? null : index - DEGREE_OFFSET;
}

// MIDI note of a scale degree; the scale lists semitones above the root (seven steps).
export function midiOf(degree, scale, root) {
  const octave = Math.floor(degree / scale.length);
  return root + 12 * octave + scale[degree - octave * scale.length];
}

export const frequencyOf = (midi) => 440 * 2 ** ((midi - 69) / 12);

// Notes of one bar: [{ step, degree, steps }] with the length in sixteenths.
export function parseLine(line) {
  const notes = [];
  [...line].forEach((char, step) => {
    if (char === HOLD) {
      if (notes.length && notes.at(-1).open) notes.at(-1).steps += 1;
      return;
    }
    if (notes.length) notes.at(-1).open = false;
    if (char === REST) return;
    notes.push({ step, degree: degreeOf(char), steps: 1, open: true });
  });
  return notes.map(({ step, degree, steps }) => ({ step, degree, steps }));
}

// Hits of one drum bar: [{ step, soft }].
export const parseHits = (line) =>
  [...line].flatMap((char, step) =>
    char === "x" || char === "o" ? [{ step, soft: char === "o" }] : [],
  );

// Every character of a line is known and the bar has the song's length.
export function lineProblems(line, length, drum = false) {
  const problems = [];
  if (line.length !== length) problems.push(`length ${line.length} instead of ${length}`);
  for (const char of line) {
    const known = drum
      ? "xo.".includes(char)
      : char === HOLD || char === REST || degreeOf(char) !== null;
    if (!known) problems.push(`unknown "${char}"`);
  }
  return problems;
}
