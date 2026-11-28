// Neon District (spec 9): synthwave around 100 bpm, A minor, four voices. Original composition
// for Jungle Ride (phase 6, 2026-11-28): Am – F – C – G with an octave-jumping eighth bass, a slow
// pad and a falling, then rising four-bar hook.
export const NEON = Object.freeze({
  id: "neon",
  bpm: 100,
  stepsPerBeat: 4,
  beatsPerBar: 4,
  root: 45,
  scale: "aeolian",
  bars: 4,
  drumTone: Object.freeze({ kick: 120, snare: 1500, hat: 7000, hatLength: 0.05 }),
  voices: Object.freeze({
    drums: Object.freeze({
      kick: ["x...x...x...x...", "x...x...x...x...", "x...x...x...x...", "x...x...x...x.x."],
      snare: ["....x.......x...", "....x.......x...", "....x.......x...", "....x.......x.oo"],
      hat: ["..x...x...x...x.", "..x...x...x...x.", "..x...x...x...x.", "..x...x...x.o..."],
    }),
    bass: Object.freeze({
      octave: 0,
      timbre: Object.freeze({ wave: "sawtooth", cutoff: 500, peak: 1400, level: 0.42 }),
      lines: ["0.7.0.7.0.7.0.7.", "5.c.5.c.5.c.5.c.", "2.9.2.9.2.9.2.9.", "6.d.6.d.6.d.6.d."],
    }),
    pad: Object.freeze({
      octave: 1,
      timbre: Object.freeze({ wave: "sawtooth", cutoff: 1200, attack: 0.4, level: 0.12, detune: 9 }),
      lines: ["0---------------", "5---------------", "2---------------", "6---------------"],
    }),
    lead: Object.freeze({
      octave: 2,
      timbre: Object.freeze({ wave: "sawtooth", cutoff: 2200, level: 0.12, echo: 0.4 }),
      lines: ["4---3-2-0---2---", "0---2-3-5---3---", "4---2-4-7-------", "6---4---3-2-1---"],
    }),
  }),
});
