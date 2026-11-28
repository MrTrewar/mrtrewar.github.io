// Angel section (spec 16): around 144 bpm, G Lydian (the raised fourth C# sounds bright and
// floating), four voices. Original composition for Jungle Ride (phase 6, 2026-11-28): G – A – Em – D,
// driving eighth bass and a melody that leaps up an octave; the voices build up over the flight.
export const ANGEL = Object.freeze({
  id: "angel",
  bpm: 144,
  stepsPerBeat: 4,
  beatsPerBar: 4,
  root: 43,
  scale: "lydian",
  bars: 4,
  drumTone: Object.freeze({ kick: 140, snare: 2100, hat: 9000, hatLength: 0.03 }),
  voices: Object.freeze({
    drums: Object.freeze({
      kick: ["x...x...x...x...", "x...x...x...x...", "x...x...x...x...", "x...x...x...x.x."],
      snare: ["....x.......x...", "....x.......x...", "....x.......x...", "....x.......x.xx"],
      hat: ["x.xxx.xxx.xxx.xx", "x.xxx.xxx.xxx.xx", "x.xxx.xxx.xxx.xx", "x.xxx.xxx.xo...."],
    }),
    bass: Object.freeze({
      octave: 0,
      timbre: Object.freeze({ wave: "square", cutoff: 700, peak: 1600, level: 0.34 }),
      lines: ["0.0.0.0.0.0.0.0.", "1.1.1.1.1.1.1.1.", "5.5.5.5.5.5.5.5.", "4.4.4.4.4.4.4.4."],
    }),
    pad: Object.freeze({
      octave: 1,
      timbre: Object.freeze({ wave: "sawtooth", cutoff: 2000, attack: 0.2, level: 0.11, detune: 7 }),
      lines: ["0---------------", "1---------------", "5---------------", "4---------------"],
    }),
    lead: Object.freeze({
      octave: 2,
      timbre: Object.freeze({ wave: "triangle", cutoff: 4000, level: 0.2, echo: 0.3 }),
      lines: ["7---6-4-6---3-4-", "5---3-5-8---7-5-", "4-5-7-9-8---7-5-", "6-------4---3-1-"],
    }),
  }),
});
