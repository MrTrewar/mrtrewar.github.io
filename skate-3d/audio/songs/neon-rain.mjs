// Neon District, piece 3 "Regen auf Glas" (phase 6 round 2, 2026-11-28): a slow 12/8 at 92 beats
// per minute, E minor, four voices. Original composition for Jungle Ride. Part A: Em – C – G – D,
// then Am – Bm, every triplet on the hat like rain, the bass climbs each chord in slow steps and
// single notes drip down from above; faster drops the second time. Part B: Am – Em – C – D in
// half-time with a pulsing bass and a sung line. Twelve steps per bar. No quote of a known tune.
export const NEON_RAIN = Object.freeze({
  id: "neon-rain",
  title: "Regen auf Glas",
  group: "neon",
  bpm: 92,
  stepsPerBeat: 3,
  beatsPerBar: 4,
  root: 40,
  scale: "aeolian",
  bars: 16,
  drumTone: Object.freeze({ kick: 115, snare: 1400, hat: 7800, hatLength: 0.035 }),
  voices: Object.freeze({
    drums: Object.freeze({
      kick: [
        "x....xx.....", "x.....x.....", "x....xx.....", "x.....x..x.x",
        "x....xx.....", "x.....x.....", "x....xx.....", "x.....x.x.x.",
        "x..........x", "x....x.....x", "x..........x", "x..x..x..x.x",
        "x..........x", "x....x.....x", "x..........x", "x.x.x.x.x.xx",
      ],
      snare: [
        "...x.....x..", "...x.....x..", "...x.....x..", "...x.....xoo",
        "...x.....x..", "...x.....x..", "...x.....x..", "...x....ox.x",
        "......x.....", "......x.....", "......x.....", "......x..xxx",
        "......x.....", "......x.....", "......x.....", "...x..x..x.x",
      ],
      hat: [
        "xxxxxxxxxxxx", "xxxxxxxxxxxx", "xxxxxxxxxxxx", "xxxxxxxxx...",
        "xxxxxxxxxxxx", "xxxxxxxxxxxx", "xxxxxxxxxxxx", "xxxxxxo.....",
        "x..x..x..x..", "x..x..x..x..", "x..x..x..x..", "x..x..x.o...",
        "x.xx.xx.xx.x", "x.xx.xx.xx.x", "x.xx.xx.xx.x", "x.xx.xxo....",
      ],
    }),
    bass: Object.freeze({
      octave: 0,
      timbre: Object.freeze({ wave: "sawtooth", cutoff: 450, peak: 1200, level: 0.42 }),
      lines: [
        "0--4--7--4--", "5--9--c--9--", "2--6--9--6--", "G--3--6--3-1",
        "0--4--7--4--", "5--9--c--9--", "3--7--a--7--", "E--1--4--1-4",
        "3-.3-.3-.a-.", "0-.0-.0-.7-.", "5-.5-.5-.c-.", "6-.6-.6-.4-2",
        "3-.3-.3-.a-.", "0-.0-.0-.7-.", "5-.5-.5-.c-.", "4-.4-.4-4-4-",
      ],
    }),
    pad: Object.freeze({
      octave: 1,
      timbre: Object.freeze({ wave: "sawtooth", cutoff: 1100, attack: 0.45, level: 0.12, detune: 9 }),
      lines: [
        "0-----------", "5-----------", "2-----------", "6-----------",
        "0-----------", "5-----------", "3-----------", "4-----------",
        "3-----------", "0-----------", "5-----------", "6-----------",
        "3-----------", "0-----------", "5-----------", "4-----------",
      ],
    }),
    lead: Object.freeze({
      octave: 2,
      timbre: Object.freeze({ wave: "triangle", cutoff: 3200, level: 0.2, echo: 0.45 }),
      lines: [
        "b--9--7--4--", "c--9--7--5--", "b--9--6--4--", "a--8--6-----",
        "b-9-7-b-9-7-", "c-9-7-c-9-7-", "c-a-7-c-a-7-", "b-----8--6-4",
        "7-----a--c--", "b-----9--7--", "9-----c--9--", "a-----8-6-8-",
        "7--a--c--a-7", "b--9--7--9-b", "c--9--7--5-7", "8-----6--4--",
      ],
    }),
  }),
});
