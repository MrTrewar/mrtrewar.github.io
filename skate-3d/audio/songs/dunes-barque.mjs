// Pharaoh Dunes, piece 2 "Sonnenbarke" (phase 6 round 2, 2026-11-28): 122 bpm, A Phrygian dominant
// (flat second B♭ under a major third C♯), four voices. Original composition for Jungle Ride.
// Part A: A – B♭ – A – Gm, then Dm – B♭, over a hand-drum pattern (low on one and three, three
// high strokes between) and a bass that swings between the root, its octave and the flat second;
// the melody turns around the step B♭–C♯. Part B: Dm – Gm – A with a rowing bass (long stroke,
// short stroke), denser hats and a melody in long notes. No quote of a known tune.
export const DUNES_BARQUE = Object.freeze({
  id: "dunes-barque",
  title: "Sonnenbarke",
  group: "dunes",
  bpm: 122,
  stepsPerBeat: 4,
  beatsPerBar: 4,
  root: 45,
  scale: "phrygianDominant",
  bars: 16,
  drumTone: Object.freeze({ kick: 105, snare: 1350, hat: 6400, hatLength: 0.04 }),
  voices: Object.freeze({
    drums: Object.freeze({
      kick: [
        "x.......x.......", "x.......x.....x.", "x.......x.......", "x.......x..x..x.",
        "x.......x.......", "x.......x.....x.", "x.......x.......", "x.....x.x.x...x.",
        "x..x....x..x....", "x..x....x..x....", "x..x....x..x....", "x..x..x.x..x.x.x",
        "x..x....x.x.....", "x..x....x.x.....", "x..x....x.x.....", "x.x.x.x.x..x..x.",
      ],
      snare: [
        "..x...x.....x...", "..x...x.....x...", "..x...x.....x...", "..x...x.....x.xx",
        "..x...x.....x...", "..x...x.....x...", "..x...x.....x...", "..x...x...x.xxox",
        "....x.x.....x.x.", "....x.x.....x.x.", "....x.x.....x.x.", "....x.x...x.xxxx",
        "....x.x.....x.x.", "....x.x.....x.x.", "....x.x.....x.x.", "..x...x..x..xxxx",
      ],
      hat: [
        "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.o...",
        "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.x.", "x.x.x.x.o.......",
        "xxx.xxx.xxx.xxx.", "xxx.xxx.xxx.xxx.", "xxx.xxx.xxx.xxx.", "xxx.xxx.xxx.o...",
        "xxx.xxx.xxx.xxx.", "xxx.xxx.xxx.xxx.", "xxx.xxx.xxx.xxx.", "xxx.xxx.o.......",
      ],
    }),
    bass: Object.freeze({
      octave: 0,
      timbre: Object.freeze({ wave: "sawtooth", cutoff: 400, peak: 950, level: 0.48 }),
      lines: [
        "0.0.7.0.1.0.7.0.", "1.1.8.1.0.1.8.1.", "0.0.7.0.1.0.7.0.", "G.G.6.G.G-0-1-0-",
        "0.0.7.0.1.0.7.0.", "1.1.8.1.0.1.8.1.", "D.D.3.D.E.D.3.D.", "1.1.8.1.1-0-G-E-",
        "D---D-3-D---D-3-", "D---D-3-D---3-5-", "G---G-6-G---G-6-", "0---0-7-0-1-0-G-",
        "D---D-3-D---D-3-", "1---1-8-1---1-8-", "G---G-6-G---6-3-", "0-0-0-0-0-1-2-4-",
      ],
    }),
    pad: Object.freeze({
      octave: 1,
      timbre: Object.freeze({ wave: "triangle", cutoff: 1500, attack: 0.3, level: 0.15 }),
      lines: [
        "0---------------", "1---------------", "0---------------", "G---------------",
        "0---------------", "1---------------", "3---------------", "1---------------",
        "3---------------", "3---------------", "G---------------", "0---------------",
        "3---------------", "1---------------", "G---------------", "0---------------",
      ],
    }),
    lead: Object.freeze({
      octave: 1,
      timbre: Object.freeze({ wave: "square", cutoff: 2100, level: 0.11, echo: 0.3 }),
      lines: [
        "7-8-9-8-7---b---", "c-a-8-a-c---a---", "b-c-b-9-8-9-7---", "a---8---6---8---",
        "b-c-b-9-b---e---", "f-d-c-d-f---c---", "e-c-a-c-e-c-a---", "c---a-8-a-8-7---",
        "a-------c-a-9-a-", "c-------e-c-a-c-", "d-------c-a-8-a-", "9-------8-9-b---",
        "a-c-e---c-a-c---", "8-a-c---a-8-a---", "6-8-a---8-6-8---", "9-8-7-----------",
      ],
    }),
  }),
});
