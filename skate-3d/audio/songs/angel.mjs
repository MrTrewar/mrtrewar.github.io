// Angel section, piece 1 "Aufwind" (spec 16): around 144 bpm, G Lydian (the raised fourth C♯
// sounds bright and floating), four voices. Original composition for Jungle Ride (phase 6,
// 2026-11-28; 16 bars since round 2). Part A (bars 1–8): G – A – Em – D, then Bm, a driving eighth
// bass and a melody that leaps up an octave. Part B (bars 9–16): Em – D – A with a dotted bass
// that pops up an octave, a broken kick and a melody that climbs each chord, second time from
// the top. Every fourth bar ends in its own fill; the voices build up over the flight. No quote
// of a known tune.
export const ANGEL = Object.freeze({
  id: "angel",
  title: "Aufwind",
  group: "angel",
  bpm: 144,
  stepsPerBeat: 4,
  beatsPerBar: 4,
  root: 43,
  scale: "lydian",
  bars: 16,
  drumTone: Object.freeze({ kick: 140, snare: 2100, hat: 9000, hatLength: 0.03 }),
  voices: Object.freeze({
    drums: Object.freeze({
      kick: [
        "x...x...x...x...", "x...x...x...x...", "x...x...x...x...", "x...x...x...x.x.",
        "x...x...x...x...", "x...x...x...x...", "x...x...x...x...", "x...x...x.x.x.x.",
        "x.....x.x.....x.", "x.....x.x.....x.", "x.....x.x.....x.", "x.....x.x.x.x.x.",
        "x...x...x...x...", "x...x...x...x...", "x...x...x...x...", "x..x..x..x..x.x.",
      ],
      snare: [
        "....x.......x...", "....x.......x...", "....x.......x...", "....x.......x.xx",
        "....x.......x...", "....x.......x...", "....x.......x...", "....x.......xxxx",
        "....x.......x...", "....x..x....x...", "....x.......x...", "....x.....x.xxxx",
        "....x.......x...", "....x..x....x...", "....x.......x...", "....x..x..x.xxxx",
      ],
      hat: [
        "x.xxx.xxx.xxx.xx", "x.xxx.xxx.xxx.xx", "x.xxx.xxx.xxx.xx", "x.xxx.xxx.xo....",
        "x.xxx.xxx.xxx.xx", "x.xxx.xxx.xxx.xx", "x.xxx.xxx.xxx.xx", "x.xxx.xxo.......",
        "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.x.", "x.x.x.x.x.o.....",
        "x.xxx.xxx.xxx.xx", "x.xxx.xxx.xxx.xx", "x.xxx.xxx.xxx.xx", "x.xxx.xxx.o.....",
      ],
    }),
    bass: Object.freeze({
      octave: 0,
      timbre: Object.freeze({ wave: "square", cutoff: 700, peak: 1600, level: 0.34 }),
      lines: [
        "0.0.0.0.0.0.0.0.", "1.1.1.1.1.1.1.1.", "5.5.5.5.5.5.5.5.", "4.4.4.4.4.4.4.4.",
        "0.0.0.0.0.0.0.0.", "1.1.1.1.1.1.1.1.", "2.2.2.2.2.2.2.2.", "4.4.4.4.4.4.5.6.",
        "5-..5-c.5-..5-c.", "4-..4-b.4-..4-b.", "1-..1-8.1-..1-8.", "1-..1-8.1.1.2.3.",
        "5-..5-c.5-..c-5.", "4-..4-b.4-..b-4.", "1-..1-8.1-..8-1.", "4.4.4.4.4-5-6-7-",
      ],
    }),
    pad: Object.freeze({
      octave: 1,
      timbre: Object.freeze({ wave: "sawtooth", cutoff: 2000, attack: 0.2, level: 0.11, detune: 7 }),
      lines: [
        "0---------------", "1---------------", "5---------------", "4---------------",
        "0---------------", "1---------------", "2---------------", "4---------------",
        "5---------------", "4---------------", "1---------------", "1---------------",
        "5---------------", "4---------------", "1---------------", "4---------------",
      ],
    }),
    lead: Object.freeze({
      octave: 2,
      timbre: Object.freeze({ wave: "triangle", cutoff: 4000, level: 0.2, echo: 0.3 }),
      lines: [
        "7---6-4-6---3-4-", "5---3-5-8---7-5-", "4-5-7-9-8---7-5-", "6-------4---3-1-",
        "7---6-4-6---7-9-", "8---7-5-8---a-8-", "9---7-6-4---6-7-", "8-------6---4---",
        "5-7-9---7-5-7---", "4-6-8---6-4-6---", "3-5-8---5-3-5---", "8-------7-5-3---",
        "9---7---5-7-9-7-", "8---6---4-6-8-6-", "8---5---3-5-8-a-", "8---6-4-6-------",
      ],
    }),
  }),
});
