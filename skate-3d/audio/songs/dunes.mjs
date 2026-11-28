// Pharaoh Dunes, piece 1 "Karawane" (spec 9): around 110 bpm, E Phrygian (the flat second F gives
// the colour), four voices. Original composition for Jungle Ride (phase 6, 2026-11-28; 16 bars
// since round 2). Part A (bars 1–8): Em – F – Dm – F/E, then G, over a droning bass with the
// half-step E–F, a 3+3+2 hat pattern and a narrow, winding melody. Part B (bars 9–16): Am – G –
// F – E stepping down, a walking eighth bass and a melody that circles each chord, second time
// turned around. Every fourth bar ends in its own fill. No quote of a known tune.
export const DUNES = Object.freeze({
  id: "dunes",
  title: "Karawane",
  group: "dunes",
  bpm: 110,
  stepsPerBeat: 4,
  beatsPerBar: 4,
  root: 40,
  scale: "phrygian",
  bars: 16,
  drumTone: Object.freeze({ kick: 110, snare: 1200, hat: 6000, hatLength: 0.04 }),
  voices: Object.freeze({
    drums: Object.freeze({
      kick: [
        "x.....x...x.....", "x.....x...x.....", "x.....x...x.....", "x.....x...x...x.",
        "x.....x...x.....", "x.....x...x.....", "x.....x...x.....", "x.....x...x.x.x.",
        "x..x....x..x....", "x..x....x..x....", "x..x....x..x....", "x..x..x.x..x.xx.",
        "x..x....x..x..x.", "x..x....x..x..x.", "x..x....x..x..x.", "x..x..x..x..x.x.",
      ],
      snare: [
        "........x.......", "........x.....o.", "........x.......", "........x...o.o.",
        "........x.......", "........x.....o.", "........x.......", "........x.....xx",
        "....x.......x...", "....x.......x.o.", "....x.......x...", "....x.......xoxx",
        "....x.......x...", "....x.......x.o.", "....x.......x...", "....x..x..x.xxxx",
      ],
      hat: [
        "x..x..x.x..x..x.", "x..x..x.x..x..x.", "x..x..x.x..x..x.", "x..x..x.x..x.o..",
        "x..x..x.x..x..x.", "x..x..x.x..x..x.", "x..x..x.x..x..x.", "x..x..x.x..x....",
        "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.o...",
        "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.x.", "x.x.x.x.o.......",
      ],
    }),
    bass: Object.freeze({
      octave: 0,
      timbre: Object.freeze({ wave: "sawtooth", cutoff: 420, peak: 1000, level: 0.5 }),
      lines: [
        "0-----1-0-----..", "0-----1-2---1-0-", "G-----0-G---E-G-", "1-----0-1-2-1-0-",
        "0-----1-0-----..", "1-----0-1---2-1-", "2-----1-2---4-2-", "1-----0-1-0-G-E-",
        "3-3-7-3-3-3-7-3-", "2-2-6-2-2-2-6-2-", "1-1-5-1-1-1-5-1-", "0-0-4-0-0-1-0-..",
        "3-3-7-3-a-7-3-7-", "2-2-6-2-9-6-2-6-", "1-1-5-1-8-5-1-5-", "0-0-4-0-0-G-E-..",
      ],
    }),
    pad: Object.freeze({
      octave: 1,
      timbre: Object.freeze({ wave: "triangle", cutoff: 1500, attack: 0.3, level: 0.16 }),
      lines: [
        "0---------------", "1---------------", "G---------------", "1-------0-------",
        "0---------------", "1---------------", "2---------------", "1---------------",
        "3---------------", "2---------------", "1---------------", "0---------------",
        "3---------------", "2---------------", "1---------------", "0---------------",
      ],
    }),
    lead: Object.freeze({
      octave: 2,
      timbre: Object.freeze({ wave: "square", cutoff: 1900, level: 0.11, echo: 0.35 }),
      lines: [
        "4-3-4-5-4---1-0-", "5---4-5-7---5-4-", "3-2-1-2-3---G---", "1---2-1-0-------",
        "4-3-4-5-4---7---", "8---7-5-7---5-4-", "9---8-6-4---6---", "5---4-3-1---0---",
        "a---7-5-7-a-c-a-", "9---6-4-6-9-b-9-", "8---5-3-5-8-a-8-", "7-8-7-5-4-------",
        "a-c-a-7-a---7-5-", "9-b-9-6-9---6-4-", "8-a-8-5-8---5-3-", "4-5-4-1-0-------",
      ],
    }),
  }),
});
