// Neon District, piece 2 "Leuchtreklame" (phase 6 round 2, 2026-11-28): driving synthwave at 112
// bpm, D minor, four voices. Original composition for Jungle Ride. Part A: Dm – B♭ – F – C, then
// Gm – A, over a galloping bass (an eighth and two sixteenths), open hats on the off-beats and a
// plucked arpeggio that flickers like a sign; the second time a sung line lies on top instead.
// Part B: F – C – Dm, half-time with long bass notes that build up again. No quote of a known
// tune.
export const NEON_SIGNS = Object.freeze({
  id: "neon-signs",
  title: "Leuchtreklame",
  group: "neon",
  bpm: 112,
  stepsPerBeat: 4,
  beatsPerBar: 4,
  root: 38,
  scale: "aeolian",
  bars: 16,
  drumTone: Object.freeze({ kick: 125, snare: 1650, hat: 7400, hatLength: 0.04 }),
  voices: Object.freeze({
    drums: Object.freeze({
      kick: [
        "x...x...x...x...", "x...x...x...x...", "x...x...x...x...", "x...x...x..x.x.x",
        "x...x...x...x...", "x...x...x...x...", "x...x...x...x...", "x...x...x.x.x.x.",
        "x.......x.......", "x.......x.......", "x.......x.......", "x...x...x.x.xxxx",
        "x.......x..x....", "x.......x..x....", "x.......x..x....", "x..x..x..x..x.x.",
      ],
      snare: [
        "....x.......x...", "....x.......x...", "....x.......x...", "....x..x....xx.x",
        "....x.......x...", "....x.......x...", "....x.......x...", "....x.......xxxx",
        "........x.......", "........x.......", "........x.......", "........x...x.xx",
        "........x.......", "........x.......", "........x.......", "....x...x..xxxxx",
      ],
      hat: [
        "x.o.x.o.x.o.x.o.", "x.o.x.o.x.o.x.o.", "x.o.x.o.x.o.x.o.", "x.o.x.o.x.o.....",
        "x.o.x.o.x.o.x.o.", "x.o.x.o.x.o.x.o.", "x.o.x.o.x.o.x.o.", "x.o.x.o.o.......",
        "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.o.",
        "x.xxx.xxx.xxx.xx", "x.xxx.xxx.xxx.xx", "x.xxx.xxx.xxx.xx", "x.xxx.xxo.......",
      ],
    }),
    bass: Object.freeze({
      octave: 0,
      timbre: Object.freeze({ wave: "square", cutoff: 520, peak: 1500, level: 0.36 }),
      lines: [
        "0.000.000.000.00", "5.555.555.555.55", "2.222.222.222.22", "G.GGG.GGG.GG6.G6",
        "0.000.000.000.00", "5.555.555.555.55", "3.333.333.333.33", "4.444.444.444.67",
        "2-------2-----9-", "G-------G-----6-", "0-------0-----7-", "0---0---0-0-0-00",
        "2-------2-----9-", "G-------G-----6-", "5-------5-----c-", "4---4---4-4-4444",
      ],
    }),
    pad: Object.freeze({
      octave: 1,
      timbre: Object.freeze({ wave: "sawtooth", cutoff: 1300, attack: 0.35, level: 0.12, detune: 8 }),
      lines: [
        "0---------------", "5---------------", "2---------------", "6---------------",
        "0---------------", "5---------------", "3---------------", "4---------------",
        "2---------------", "6---------------", "0---------------", "0---------------",
        "2---------------", "6---------------", "5---------------", "4---------------",
      ],
    }),
    lead: Object.freeze({
      octave: 2,
      timbre: Object.freeze({ wave: "square", cutoff: 2600, level: 0.1, echo: 0.4 }),
      lines: [
        "0.4.7.4.9.7.4.7.", "5.7.9.7.c.9.7.9.", "2.4.6.4.9.6.4.6.", "6.8.a.8.d.a.8.a.",
        "9---7-4-7---4---", "9---7-5-7---c---", "a---7-5-7---a---", "8---6-4-8-6-4-1-",
        "9-------b-9-6---", "8-------a-8-6---", "7-------9-7-4---", "7---4---2---0---",
        "9---b---d-b-9---", "8---a---d-a-8---", "7---9---c-9-7---", "8-------6-4-1---",
      ],
    }),
  }),
});
