// Dschungel, piece 1 "Kronendach" (spec 9): breakbeat around 160 bpm, D Dorian, four voices.
// Original composition for Jungle Ride (phase 6, 2026-11-28; 16 bars since round 2). Part A (bars
// 1–8): Dm – G – C – Am with a syncopated sub-bass on the root, the melody climbs over eight bars
// and comes to rest on D. Part B (bars 9–16): F – G – Am with a 3+3+2 bass and rolling hats, the
// melody answers from above, second time varied. Every fourth bar ends in its own fill. No quote
// of a known tune or break.
export const JUNGLE = Object.freeze({
  id: "jungle",
  title: "Kronendach",
  group: "jungle",
  bpm: 160,
  stepsPerBeat: 4,
  beatsPerBar: 4,
  root: 38,
  scale: "dorian",
  bars: 16,
  drumTone: Object.freeze({ kick: 150, snare: 1900, hat: 8200, hatLength: 0.035 }),
  voices: Object.freeze({
    drums: Object.freeze({
      kick: [
        "x.........x.....", "x.x.......x..x..", "x.........x.....", "x.x.......x.x.x.",
        "x.........x.....", "x.x.......x..x..", "x.........x.....", "x.x.....x.x...x.",
        "x.....x...x.....", "x.....x...x..x..", "x.....x...x.....", "x.....x.x...x.x.",
        "x.....x...x.....", "x.....x...x..x..", "x.....x...x.....", "x..x..x..x..x.x.",
      ],
      snare: [
        "....x..o.o..x..o", "....x..o.o..x...", "....x..o.o..x..o", "....x..o..x.xxox",
        "....x..o.o..x..o", "....x..o.o..x...", "....x..o.o..x..o", "....x..o.x..x.xx",
        "....x.......x..o", "....x....o..x...", "....x.......x..o", "....x.....x..xox",
        "....x.......x..o", "....x....o..x...", "....x.......x..o", "....x.x...x.xxxx",
      ],
      hat: [
        "x.x.x.x.x.x.x.x.", "x.x.x.xox.x.x.x.", "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.....",
        "x.x.x.x.x.x.x.x.", "x.x.x.xox.x.x.x.", "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x...",
        "xxx.xxx.xxx.xxx.", "xxx.xxx.xxx.xxo.", "xxx.xxx.xxx.xxx.", "xxx.xxx.x.x.....",
        "xxx.xxx.xxx.xxx.", "xxx.xxx.xxx.xxo.", "xxx.xxx.xxx.xxx.", "xxx.xxx.o.......",
      ],
    }),
    bass: Object.freeze({
      octave: 0,
      timbre: Object.freeze({ wave: "sawtooth", cutoff: 320, peak: 900, level: 0.5 }),
      lines: [
        "0-----..0-.3-2--", "3-----..3-.5-4--", "G-----..G-.2-1--", "4-----..4-.3-2-1",
        "0-----..0-.3-2--", "3-----..3-.5-7--", "G-----..G-.2-1--", "4-----..4-4-2-1-",
        "2..2..2.2..2..4.", "3..3..3.3..3..5.", "4..4..4.4..4..b.", "4..4..4.4-3-2-1-",
        "2..2..2.2..2..4.", "3..3..3.3..5..3.", "0..0..0.0..7..0.", "4--.4--.4-3-2-1.",
      ],
    }),
    pad: Object.freeze({
      octave: 1,
      timbre: Object.freeze({ wave: "triangle", cutoff: 1800, attack: 0.25, level: 0.16 }),
      lines: [
        "0---------------", "3---------------", "G---------------", "4---------------",
        "0---------------", "3---------------", "G---------------", "4---------------",
        "2---------------", "3---------------", "4---------------", "4---------------",
        "2---------------", "3---------------", "0---------------", "4---------------",
      ],
    }),
    lead: Object.freeze({
      octave: 2,
      timbre: Object.freeze({ wave: "square", cutoff: 2600, level: 0.13, echo: 0.3 }),
      lines: [
        "4-.6-7--64.34--.", "5.7.8-7-5-4-3--.", "6--8--7-6-3---..", "4-6-8--76-4---..",
        "7--6-4--3-4-6-..", "5-.3.5-7--8-7-5.", "6-8-a--9-8-6-8--", "7-------........",
        "9--8-6-.4--6-8-.", "a--9-7-.5--7-9-.", "b--a-8-.6--8-a-.", "b-------8---6---",
        "9-.9-8-6-.4-6-8.", "a-.a-9-7-.5-7-9.", "9-7-4-.7-9-.b---", "8---6---4-3-1-..",
      ],
    }),
  }),
});
