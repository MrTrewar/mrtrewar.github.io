// Neon District, piece 1 "Nachtlinie" (spec 9): synthwave around 100 bpm, A minor, four voices.
// Original composition for Jungle Ride (phase 6, 2026-11-28; 16 bars since round 2). Part A (bars
// 1–8): Am – F – C – G, then Em, with an octave-jumping eighth bass, a slow pad and a falling,
// then rising hook that answers itself higher the second time. Part B (bars 9–16): Dm – Am – F –
// G with a 3+3+2 bass, eighth hats and a melody in long notes. Every fourth bar ends in its own
// fill. No quote of a known tune.
export const NEON = Object.freeze({
  id: "neon",
  title: "Nachtlinie",
  group: "neon",
  bpm: 100,
  stepsPerBeat: 4,
  beatsPerBar: 4,
  root: 45,
  scale: "aeolian",
  bars: 16,
  drumTone: Object.freeze({ kick: 120, snare: 1500, hat: 7000, hatLength: 0.05 }),
  voices: Object.freeze({
    drums: Object.freeze({
      kick: [
        "x...x...x...x...", "x...x...x...x...", "x...x...x...x...", "x...x...x...x.x.",
        "x...x...x...x...", "x...x...x...x...", "x...x...x...x...", "x...x...x.x.x...",
        "x...x..xx...x...", "x...x..xx...x...", "x...x..xx...x...", "x...x..xx.x.x.x.",
        "x...x..xx...x...", "x...x..xx...x...", "x...x..xx...x...", "x...x..xx..x..x.",
      ],
      snare: [
        "....x.......x...", "....x.......x...", "....x.......x...", "....x.......x.oo",
        "....x.......x...", "....x.......x...", "....x.......x...", "....x.......x.xx",
        "....x.......x...", "....x..o....x...", "....x.......x...", "....x.......xoxx",
        "....x.......x...", "....x..o....x...", "....x.......x...", "....x.....x.xxxx",
      ],
      hat: [
        "..x...x...x...x.", "..x...x...x...x.", "..x...x...x...x.", "..x...x...x.o...",
        "..x...x...x...x.", "..x...x...x...x.", "..x...x...x...x.", "..x...x...o.....",
        "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.o...",
        "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.x.", "x.x.x.x.o.......",
      ],
    }),
    bass: Object.freeze({
      octave: 0,
      timbre: Object.freeze({ wave: "sawtooth", cutoff: 500, peak: 1400, level: 0.42 }),
      lines: [
        "0.7.0.7.0.7.0.7.", "5.c.5.c.5.c.5.c.", "2.9.2.9.2.9.2.9.", "6.d.6.d.6.d.6.d.",
        "0.7.0.7.0.7.0.7.", "5.c.5.c.5.c.5.c.", "2.9.2.9.2.9.2.9.", "4.b.4.b.4.b.4-6-",
        "3--3--3-3--3--a-", "0--0--0-0--0--7-", "5--5--5-5--5--c-", "6--6--6-6--6-4-2",
        "3--3--3-3--3--a-", "0--0--0-0--0--7-", "5--5--5-5--5--c-", "4--4--4-4-4-4-b-",
      ],
    }),
    pad: Object.freeze({
      octave: 1,
      timbre: Object.freeze({ wave: "sawtooth", cutoff: 1200, attack: 0.4, level: 0.12, detune: 9 }),
      lines: [
        "0---------------", "5---------------", "2---------------", "6---------------",
        "0---------------", "5---------------", "2---------------", "4---------------",
        "3---------------", "0---------------", "5---------------", "6---------------",
        "3---------------", "0---------------", "5---------------", "4---------------",
      ],
    }),
    lead: Object.freeze({
      octave: 2,
      timbre: Object.freeze({ wave: "sawtooth", cutoff: 2200, level: 0.12, echo: 0.4 }),
      lines: [
        "4---3-2-0---2---", "0---2-3-5---3---", "4---2-4-7-------", "6---4---3-2-1---",
        "7---6-4-2---4---", "5---7-9-7---5---", "4---6-4-2-------", "8---6---4-6-8---",
        "3-------5---7---", "7-----6-4-------", "5-------7---9---", "8-----6-8---a---",
        "3---5-7-5---3---", "4---7-6-4---2---", "5-7-9---7-5-----", "4-------6-4-1---",
      ],
    }),
  }),
});
