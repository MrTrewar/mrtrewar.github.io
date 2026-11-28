// Pharaoh Dunes, piece 3 "Skarabäus-Tanz" (phase 6 round 2, 2026-11-28): a dance in 12/8 at 104
// beats per minute, D Phrygian, four voices. Original composition for Jungle Ride. Part A: Dm –
// E♭ – Dm – Cm, then F – E♭; the hat plays six even strokes against the four beats, the bass
// scuttles between the root, its octave and the flat second, the melody turns in triplets. Part
// B: B♭ – Cm – Dm with a kick on every beat, long bass notes and a calmer line; second time in
// running eighths. Twelve steps per bar. No quote of a known tune.
export const DUNES_SCARAB = Object.freeze({
  id: "dunes-scarab",
  title: "Skarabäus-Tanz",
  group: "dunes",
  bpm: 104,
  stepsPerBeat: 3,
  beatsPerBar: 4,
  root: 38,
  scale: "phrygian",
  bars: 16,
  drumTone: Object.freeze({ kick: 112, snare: 1250, hat: 6200, hatLength: 0.04 }),
  voices: Object.freeze({
    drums: Object.freeze({
      kick: [
        "x.....x..x..", "x.....x.....", "x.....x..x..", "x..x..x..x.x",
        "x.....x..x..", "x.....x.....", "x.....x..x..", "x.....x.x.x.",
        "x..x..x..x..", "x..x..x..x..", "x..x..x..x..", "x..x..x.xx.x",
        "x..x..x..x.x", "x..x..x..x.x", "x..x..x..x.x", "x.x.x.x.x.xx",
      ],
      snare: [
        "....x.....x.", "....x.....x.", "....x.....x.", "....x...x.xx",
        "....x.....x.", "....x.....x.", "....x.....x.", "....x..x.xox",
        "...x.....x..", "...x.....x..", "...x.....x..", "...x.....xxx",
        "...x.....x..", "...x.....x..", "...x.....x..", "...x..x..x.x",
      ],
      hat: [
        "x.x.x.x.x.x.", "x.x.x.x.x.x.", "x.x.x.x.x.x.", "x.x.x.x.o...",
        "x.x.x.x.x.x.", "x.x.x.x.x.x.", "x.x.x.x.x.x.", "x.x.x.o.....",
        "x.xx.xx.xx.x", "x.xx.xx.xx.x", "x.xx.xx.xx.x", "x.xx.xx.o...",
        "x.xx.xx.xx.x", "x.xx.xx.xx.x", "x.xx.xx.xx.x", "x.xx.xo.....",
      ],
    }),
    bass: Object.freeze({
      octave: 0,
      timbre: Object.freeze({ wave: "sawtooth", cutoff: 440, peak: 1100, level: 0.48 }),
      lines: [
        "0-0.7-0.1-0.", "1-1.8-1.0-1.", "0-0.7-0.1-0.", "G-G.6-G-0-1-",
        "0-0.7-0.1-0.", "1-1.8-1.0-1.", "2-2.9-2.1-2.", "1-1.8-1-0-G-",
        "5--5--5--c--", "6--6--6--d--", "0--0--0--7--", "0--0--0-1-0-",
        "5--5--5--c-5", "6--6--6--d-6", "1--1--1--8-1", "0-0-0-1-0-G-",
      ],
    }),
    pad: Object.freeze({
      octave: 1,
      timbre: Object.freeze({ wave: "triangle", cutoff: 1500, attack: 0.3, level: 0.15 }),
      lines: [
        "0-----------", "1-----------", "0-----------", "G-----------",
        "0-----------", "1-----------", "2-----------", "1-----------",
        "5-----------", "6-----------", "0-----------", "0-----------",
        "5-----------", "6-----------", "1-----------", "0-----------",
      ],
    }),
    lead: Object.freeze({
      octave: 2,
      timbre: Object.freeze({ wave: "square", cutoff: 1800, level: 0.11, echo: 0.3 }),
      lines: [
        "7-87-54-.4-5", "8-a8-53-.3-5", "7-87-54-.2-4", "6-86-31-.1-3",
        "b--9-7b--9-7", "a--8-5a--8-5", "b--9-6b--9-6", "a-8-5-3-1---",
        "9-----7--5--", "a-----8--6--", "b-----9--7--", "8-7-5-4-----",
        "5-7-9-7-5-7-", "6-8-a-8-6-8-", "8-a-8-5-3-5-", "4-5-4-1-0---",
      ],
    }),
  }),
});
