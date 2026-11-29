// Angel section, piece 2 "Himmelsleiter" (phase 6 round 2, 2026-11-28): 152 bpm, D Lydian, four
// voices. Original composition for Jungle Ride. Part A: D – E – D – Bm, then F♯m – A; the bass
// climbs each chord like the rungs of a ladder (root, third, fifth, octave), the kick is broken
// and the melody climbs with it, the second time it comes down from the top. Part B: F♯m – E – D
// with a straight kick, a 3+3+2 bass and long melody notes. No quote of a known tune.
export const ANGEL_LADDER = Object.freeze({
  id: "angel-ladder",
  title: "Himmelsleiter",
  group: "angel",
  bpm: 152,
  stepsPerBeat: 4,
  beatsPerBar: 4,
  root: 38,
  scale: "lydian",
  bars: 16,
  drumTone: Object.freeze({ kick: 135, snare: 2000, hat: 8800, hatLength: 0.03 }),
  voices: Object.freeze({
    drums: Object.freeze({
      kick: [
        "x..x..x...x.x...", "x..x..x...x.....", "x..x..x...x.x...", "x..x..x..x..x.x.",
        "x..x..x...x.x...", "x..x..x...x.....", "x..x..x...x.x...", "x..x..x.x.x.x.x.",
        "x...x...x...x...", "x...x...x...x...", "x...x...x...x...", "x...x...x.x.x.xx",
        "x...x...x...x.x.", "x...x...x...x.x.", "x...x...x...x.x.", "x.x.x.x.x.x.x.x.",
      ],
      snare: [
        "....x.......x...", "....x.......x...", "....x.......x...", "....x....x..xxxx",
        "....x.......x...", "....x.......x...", "....x.......x...", "....x..x....xoxx",
        "....x.......x...", "....x.......x...", "....x.......x...", "....x.......xxxx",
        "....x..o....x...", "....x..o....x...", "....x..o....x...", "....x...x.x.xxxx",
      ],
      hat: [
        "x.x.x.xxx.x.x.xx", "x.x.x.xxx.x.x.xx", "x.x.x.xxx.x.x.xx", "x.x.x.xxx.x.o...",
        "x.x.x.xxx.x.x.xx", "x.x.x.xxx.x.x.xx", "x.x.x.xxx.x.x.xx", "x.x.x.xxo.......",
        "..x...x...x...x.", "..x...x...x...x.", "..x...x...x...x.", "..x...x...o.....",
        "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.x.", "x.x.x.x.o.......",
      ],
    }),
    bass: Object.freeze({
      octave: 0,
      timbre: Object.freeze({ wave: "square", cutoff: 650, peak: 1500, level: 0.32 }),
      lines: [
        "0.2.4.7.0.2.4.7.", "1.3.5.8.1.3.5.8.", "0.2.4.7.0.2.4.7.", "F.0.2.5.F.0.5.7.",
        "0.2.4.7.0.2.4.7.", "1.3.5.8.1.3.5.8.", "2.4.6.9.2.4.6.9.", "4.6.8.b.4.6.8.b.",
        "2..2..2.2..2..2.", "1..1..1.1..1..1.", "0..0..0.0..0..0.", "1..1..1.1.3.5.8.",
        "2..2..2.2..2..9.", "1..1..1.1..1..8.", "5..5..5.5..5..c.", "4..4..4.4-5-6-7-",
      ],
    }),
    pad: Object.freeze({
      octave: 1,
      timbre: Object.freeze({ wave: "sawtooth", cutoff: 2000, attack: 0.2, level: 0.1, detune: 7 }),
      lines: [
        "0---------------", "1---------------", "0---------------", "5---------------",
        "0---------------", "1---------------", "2---------------", "4---------------",
        "2---------------", "1---------------", "0---------------", "1---------------",
        "2---------------", "1---------------", "5---------------", "4---------------",
      ],
    }),
    lead: Object.freeze({
      octave: 2,
      timbre: Object.freeze({ wave: "triangle", cutoff: 4200, level: 0.2, echo: 0.3 }),
      lines: [
        "0-2-4-7-9---7---", "1-3-5-8-a---8---", "2-4-7-9-b---9---", "c---9---7---5---",
        "b-9-7-9-b---e---", "c-a-8-a-c---8---", "d-b-9-b-d---b---", "b-------8-6-4---",
        "9-------b-9-6---", "8-------a-8-5---", "7-------9-7-4---", "5---8---a---c---",
        "9-b-d-b-9---6---", "8-a-c-a-8---5---", "7-9-c-9-7---5---", "8---6---4-6-8-b-",
      ],
    }),
  }),
});
