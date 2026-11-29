// Dschungel, piece 2 "Lianenschwung" (phase 6 round 2, 2026-11-28): a shuffle in 12/8 at 150 beats
// per minute, A Dorian, four voices. Original composition for Jungle Ride. Part A: Am – D – Am –
// Em over a bouncing boogie bass (root, fifth, octave with a pick-up on every third triplet), the
// melody leaps up and glides down like a swing on a liana. Part B: C – G – D – Em, long bass
// notes, every triplet on the hat, the melody in broad arcs; second time broken up. Twelve steps
// per bar (three per beat). No quote of a known tune.
export const JUNGLE_LIANA = Object.freeze({
  id: "jungle-liana",
  title: "Lianenschwung",
  group: "jungle",
  bpm: 150,
  stepsPerBeat: 3,
  beatsPerBar: 4,
  root: 45,
  scale: "dorian",
  bars: 16,
  drumTone: Object.freeze({ kick: 140, snare: 1700, hat: 7600, hatLength: 0.04 }),
  voices: Object.freeze({
    drums: Object.freeze({
      kick: [
        "x.....x....x", "x.....x..x..", "x.....x....x", "x..x..x..x.x",
        "x.....x....x", "x.....x..x..", "x.....x....x", "x.....x.x.x.",
        "x....xx....x", "x....xx..x..", "x....xx....x", "x.x.x.x..x.x",
        "x....xx....x", "x....xx..x..", "x....xx....x", "x..x..x.x.xx",
      ],
      snare: [
        "...x.....x..", "...x.....x.o", "...x.....x..", "...x..o..xoo",
        "...x.....x..", "...x.....x.o", "...x.....x..", "...x....ox.x",
        "...x.....x..", "...x....ox..", "...x.....x..", "...x.x...xxx",
        "...x.....x..", "...x....ox..", "...x.....x..", "...x..x..x.x",
      ],
      hat: [
        "x.xx.xx.xx.x", "x.xx.xx.xx.x", "x.xx.xx.xx.x", "x.xx.xx.x...",
        "x.xx.xx.xx.x", "x.xx.xx.xx.x", "x.xx.xx.xx.x", "x.xx.xx.o...",
        "xxxxxxxxxxxx", "xxxxxxxxxxxx", "xxxxxxxxxxxx", "xxxxxxo.....",
        "xxxxxxxxxxxx", "xxxxxxxxxxxx", "xxxxxxxxxxxx", "xxxxxx.o.o..",
      ],
    }),
    bass: Object.freeze({
      octave: 0,
      timbre: Object.freeze({ wave: "sawtooth", cutoff: 380, peak: 1000, level: 0.48 }),
      lines: [
        "0.04.07.04.0", "3.37.3a.37.3", "0.04.07.04.2", "4.48.46.48.4",
        "0.04.07.04.0", "3.37.3a.37.5", "G.G3.G6.G3.G", "4.48.4-3-2-1",
        "2--2-.6--4-.", "G--G-.3--1-.", "3--3-.7--5-.", "4--4-.4-3-2-",
        "2--2-.6--4-.", "G--G-.3--1-.", "3--3-.7--5-.", "3--3-.5-4-21",
      ],
    }),
    pad: Object.freeze({
      octave: 1,
      timbre: Object.freeze({ wave: "triangle", cutoff: 1700, attack: 0.2, level: 0.15 }),
      lines: [
        "0-----------", "3-----------", "0-----------", "4-----------",
        "0-----------", "3-----------", "G-----------", "4-----------",
        "2-----------", "G-----------", "3-----------", "4-----------",
        "2-----------", "G-----------", "3-----------", "3-----------",
      ],
    }),
    lead: Object.freeze({
      octave: 2,
      timbre: Object.freeze({ wave: "triangle", cutoff: 3000, level: 0.2, echo: 0.3 }),
      lines: [
        "0-.4--7-64-2", "3-.5--7-53-0", "2-.4--7-64-0", "4--.6-4-1---",
        "7-.6--4-24-0", "5-.7--5-35-3", "6-.3--1-G1-3", "4-----.1-2-4",
        "6--4--2--4-6", "6--3--1--3-6", "7--5--3--5-7", "6-4-1-4-6-4-",
        "6-.6-42-.4-6", "6-.6-31-.3-6", "7-.7-53-.5-7", "5--3--0-----",
      ],
    }),
  }),
});
