// Pharaoh Dunes (spec 9): around 110 bpm, E Phrygian (the flat second F gives the colour), four
// voices. Original composition for Jungle Ride (phase 6, 2026-11-28): Em – F – Dm – F/E over a
// droning bass with the half-step E–F, a 3+3+2 hat pattern and a narrow, winding melody.
export const DUNES = Object.freeze({
  id: "dunes",
  bpm: 110,
  stepsPerBeat: 4,
  beatsPerBar: 4,
  root: 40,
  scale: "phrygian",
  bars: 4,
  drumTone: Object.freeze({ kick: 110, snare: 1200, hat: 6000, hatLength: 0.04 }),
  voices: Object.freeze({
    drums: Object.freeze({
      kick: ["x.....x...x.....", "x.....x...x.....", "x.....x...x.....", "x.....x...x...x."],
      snare: ["........x.......", "........x.....o.", "........x.......", "........x...o.o."],
      hat: ["x..x..x.x..x..x.", "x..x..x.x..x..x.", "x..x..x.x..x..x.", "x..x..x.x..x.o.."],
    }),
    bass: Object.freeze({
      octave: 0,
      timbre: Object.freeze({ wave: "sawtooth", cutoff: 420, peak: 1000, level: 0.5 }),
      lines: ["0-----1-0-----..", "0-----1-2---1-0-", "G-----0-G---E-G-", "1-----0-1-2-1-0-"],
    }),
    pad: Object.freeze({
      octave: 1,
      timbre: Object.freeze({ wave: "triangle", cutoff: 1500, attack: 0.3, level: 0.16 }),
      lines: ["0---------------", "1---------------", "G---------------", "1-------0-------"],
    }),
    lead: Object.freeze({
      octave: 2,
      timbre: Object.freeze({ wave: "square", cutoff: 1900, level: 0.11, echo: 0.35 }),
      lines: ["4-3-4-5-4---1-0-", "5---4-5-7---5-4-", "3-2-1-2-3---G---", "1---2-1-0-------"],
    }),
  }),
});
