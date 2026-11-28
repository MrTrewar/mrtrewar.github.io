// Dschungel, piece 3 "Wasserfall" (phase 6 round 2, 2026-11-28): half-time drums at 172 bpm with
// rolling hats, G Dorian, four voices. Original composition for Jungle Ride. Part A: Gm – B♭ – C –
// Dm, the bass falls through each chord in eighths and the melody tumbles down in two waves per
// bar. Part B: C – Dm – Gm, a pulsing root with octave pops, the melody rises like spray and
// settles; second time broken up. No quote of a known tune.
export const JUNGLE_FALLS = Object.freeze({
  id: "jungle-falls",
  title: "Wasserfall",
  group: "jungle",
  bpm: 172,
  stepsPerBeat: 4,
  beatsPerBar: 4,
  root: 43,
  scale: "dorian",
  bars: 16,
  drumTone: Object.freeze({ kick: 145, snare: 1800, hat: 8600, hatLength: 0.03 }),
  voices: Object.freeze({
    drums: Object.freeze({
      kick: [
        "x.....x.......x.", "x.....x...x.....", "x.....x.......x.", "x.....x..x..x.x.",
        "x.....x.......x.", "x.....x...x.....", "x.....x.......x.", "x..x..x...x...x.",
        "x..x......x..x..", "x..x......x.....", "x..x......x..x..", "x..x..x..x..x...",
        "x..x......x..x..", "x..x......x.....", "x..x......x..x..", "x.x...x.x...x.x.",
      ],
      snare: [
        "........x.......", "........x.....o.", "........x.......", "........x..x.xxx",
        "........x.......", "........x.....o.", "........x.......", "........x.x.xxox",
        "........x.......", "........x...o...", "........x.......", "........x.xx.xxx",
        "........x.......", "........x...o...", "........x.......", "....x...x..xxxxx",
      ],
      hat: [
        "x.xxx.xxx.xxx.xx", "x.xxx.xxx.xxx.xx", "x.xxx.xxx.xxx.xx", "x.xxx.xxx.x.....",
        "x.xxx.xxx.xxx.xx", "x.xxx.xxx.xxx.xx", "x.xxx.xxx.xxx.xx", "x.xxx.xxo.......",
        "x.x.xxx.x.x.xxx.", "x.x.xxx.x.x.xxx.", "x.x.xxx.x.x.xxx.", "x.x.xxx.x.x.....",
        "x.x.xxx.x.x.xxx.", "x.x.xxx.x.x.xxx.", "x.x.xxx.x.x.xxx.", "x.x.xxx.o.......",
      ],
    }),
    bass: Object.freeze({
      octave: 0,
      timbre: Object.freeze({ wave: "sawtooth", cutoff: 360, peak: 1100, level: 0.46 }),
      lines: [
        "7.4.2.0.7.4.2.0.", "9.6.4.2.9.6.4.2.", "a.7.5.3.a.7.5.3.", "4.1.G.D.4.1.4.6.",
        "7.4.2.0.7.4.2.0.", "9.6.4.2.9.6.4.2.", "6.3.1.G.6.3.1.G.", "a.7.5.3.3-5-7-a-",
        "3.33.3a.3.33.3a.", "4.44.4b.4.44.4b.", "0.00.07.0.00.07.", "0.00.07.0-2-4-6-",
        "3.33.3a.3.33.3a.", "4.44.4b.4.44.4b.", "G.GG.G6.G.GG.G6.", "4.44.4b.4-3-2-1-",
      ],
    }),
    pad: Object.freeze({
      octave: 1,
      timbre: Object.freeze({ wave: "triangle", cutoff: 1900, attack: 0.25, level: 0.15 }),
      lines: [
        "0---------------", "2---------------", "3---------------", "4---------------",
        "0---------------", "2---------------", "G---------------", "3---------------",
        "3---------------", "4---------------", "0---------------", "0---------------",
        "3---------------", "4---------------", "G---------------", "4---------------",
      ],
    }),
    lead: Object.freeze({
      octave: 1,
      timbre: Object.freeze({ wave: "square", cutoff: 2400, level: 0.12, echo: 0.35 }),
      lines: [
        "e-b-9-7-b-9-7-4-", "d-b-9-6-b-9-6-4-", "e-c-a-7-c-a-7-5-", "d-b-8-6-8---b---",
        "e--b-9-7--b-9-7-", "d--b-9-6--b-9-6-", "d--a-8-6--a-8-6-", "c--a-7---5-7-a-c",
        "7-a-c-e-c-a-c---", "8-b-d-f-d-b-d---", "e---d-b-9-b-d-b-", "9-------7-------",
        "7-a-c-e-.e-c-a-c", "8-b-d-f-.f-d-b-d", "d---a-8-6-8-a-d-", "b---8---6-4-1-..",
      ],
    }),
  }),
});
