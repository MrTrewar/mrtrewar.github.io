// Songs as data (spec 9, phase 6; round 2 of 2026-11-28: more pieces, longer forms). Every line
// is valid and one bar long, each piece has its four voices, a form of at least 16 bars in two
// parts with a fill at the end of every fourth bar and no four-bar block that comes back
// unchanged, at whatever flow stage. The pieces of one world differ clearly (tempo or metre, bass
// figure, melody), tempo and scale follow spec 9, and the notes stay in a range a phone speaker
// can carry.
import assert from "node:assert/strict";
import test from "node:test";

import { lineProblems, midiOf, parseLine } from "../audio/notation.mjs";
import { DRUMS, SCALES, VOICES, barStepsOf } from "../audio/songs/compile.mjs";
import { SONG_DATA, SONG_GROUPS, SONGS } from "../audio/songs/index.mjs";

const ALL = Object.values(SONG_DATA);
const BLOCK = 4;
// The voices that play at Cruise, Flow and Fire (audio/mix.mjs).
const MIXES = Object.freeze([
  ["drums", "bass"],
  ["drums", "bass", "pad"],
  ["drums", "bass", "pad", "lead"],
]);

const linesOf = (song, voice) =>
  voice === "drums"
    ? DRUMS.map((drum) => song.voices.drums[drum])
    : [song.voices[voice].lines];

// What one bar of the given voices sounds like, as text.
const barOf = (song, voices, bar) =>
  voices
    .flatMap((voice) => linesOf(song, voice))
    .map((lines) => lines[bar % lines.length])
    .join("|");

const blockOf = (song, voices, block) =>
  Array.from({ length: BLOCK }, (_, index) =>
    barOf(song, voices, block * BLOCK + index),
  ).join(" ");

test("every line is one bar of known characters", () => {
  for (const song of ALL) {
    const steps = barStepsOf(song);
    assert.deepEqual(
      Object.keys(song.voices).sort(),
      [...VOICES].sort(),
      song.id,
    );
    for (const drum of DRUMS)
      for (const line of song.voices.drums[drum])
        assert.deepEqual(
          lineProblems(line, steps, true),
          [],
          `${song.id} ${drum} ${line}`,
        );
    for (const voice of ["bass", "pad", "lead"])
      for (const line of song.voices[voice].lines)
        assert.deepEqual(
          lineProblems(line, steps),
          [],
          `${song.id} ${voice} ${line}`,
        );
  }
});

test("every piece has a title, a group and a form of at least 16 bars in whole blocks", () => {
  const titles = new Set();
  for (const song of ALL) {
    assert.ok(song.title.length >= 4, song.id);
    assert.ok(!titles.has(song.title), `${song.title} twice`);
    titles.add(song.title);
    assert.ok(SONG_GROUPS[song.group].includes(song.id), song.id);
    assert.ok(song.bars >= 16, `${song.id}: ${song.bars} bars`);
    assert.equal(song.bars % BLOCK, 0, song.id);
    for (const voice of VOICES)
      for (const lines of linesOf(song, voice))
        assert.equal(lines.length, song.bars, `${song.id} ${voice}`);
  }
  assert.equal(ALL.length, 11);
});

test("no four-bar block comes back unchanged, at any flow stage", () => {
  for (const song of ALL)
    for (const voices of [...MIXES, ["lead"]]) {
      const blocks = Array.from({ length: song.bars / BLOCK }, (_, block) =>
        blockOf(song, voices, block),
      );
      assert.equal(
        new Set(blocks).size,
        blocks.length,
        `${song.id} repeats a block with ${voices.join("+")}`,
      );
    }
});

test("every piece has two parts with their own chords, bass figure and melody", () => {
  for (const song of ALL) {
    const half = song.bars / 2;
    for (const voice of ["pad", "bass", "lead"]) {
      const { lines } = song.voices[voice];
      const first = lines.slice(0, half).join(" ");
      const second = lines.slice(half).join(" ");
      assert.notEqual(first, second, `${song.id} ${voice}`);
    }
    // The bass of part B is a figure of its own: its opening bar occurs nowhere in part A.
    const bass = song.voices.bass.lines;
    const rhythm = (line) => line.replace(/[^.-]/g, "x");
    assert.ok(
      !bass.slice(0, half).map(rhythm).includes(rhythm(bass[half])),
      `${song.id}: part B keeps the bass rhythm of part A`,
    );
  }
});

test("every fourth bar ends in a fill of its own", () => {
  for (const song of ALL) {
    const fills = [];
    for (let block = 0; block < song.bars / BLOCK; block++) {
      const bars = Array.from({ length: BLOCK }, (_, index) =>
        barOf(song, ["drums"], block * BLOCK + index),
      );
      const fill = bars.pop();
      assert.ok(!bars.includes(fill), `${song.id} block ${block}: no fill`);
      fills.push(fill);
    }
    assert.equal(new Set(fills).size, fills.length, `${song.id}: same fill`);
  }
});

test("the pieces of one group differ in tempo or metre, bass figure and melody", () => {
  for (const [group, ids] of Object.entries(SONG_GROUPS))
    for (const first of ids)
      for (const second of ids) {
        if (first >= second) continue;
        const [a, b] = [SONG_DATA[first], SONG_DATA[second]];
        const label = `${group}: ${first} / ${second}`;
        assert.ok(
          Math.abs(a.bpm - b.bpm) >= 6 || barStepsOf(a) !== barStepsOf(b),
          `${label} tempo`,
        );
        for (const voice of ["bass", "lead"]) {
          const lines = new Set(a.voices[voice].lines);
          const shared = b.voices[voice].lines.filter((line) =>
            lines.has(line),
          );
          assert.deepEqual(shared, [], `${label} share ${voice} lines`);
        }
        assert.ok(
          a.root !== b.root || a.scale !== b.scale,
          `${label} share the key`,
        );
      }
});

test("tempo and scale per world follow spec 9", () => {
  const { jungle, neon, dunes } = SONG_DATA;
  // The first piece of each world is the one spec 9 describes.
  assert.ok(jungle.bpm >= 150 && jungle.bpm <= 170);
  assert.ok(neon.bpm >= 95 && neon.bpm <= 105);
  assert.ok(dunes.bpm >= 105 && dunes.bpm <= 115);
  assert.deepEqual(SCALES.phrygian.slice(0, 2), [0, 1], "flat second");
  assert.deepEqual(SCALES.phrygianDominant.slice(0, 3), [0, 1, 4]);
  // The further pieces stay in the character of their world.
  const bands = { jungle: [145, 176], neon: [88, 116], dunes: [100, 126] };
  const scales = {
    jungle: ["dorian"],
    neon: ["aeolian"],
    dunes: ["phrygian", "phrygianDominant"],
    angel: ["lydian"],
  };
  for (const song of ALL) {
    assert.ok(scales[song.group].includes(song.scale), song.id);
    const band = bands[song.group];
    if (band)
      assert.ok(song.bpm >= band[0] && song.bpm <= band[1], `${song.id} bpm`);
  }
  assert.deepEqual(SONG_GROUPS.jungle[0], "jungle");
  assert.deepEqual(SONG_GROUPS.neon[0], "neon");
  assert.deepEqual(SONG_GROUPS.dunes[0], "dunes");
  assert.deepEqual(SONG_GROUPS.angel[0], "angel");
});

// Phone speakers barely play below ~150 Hz: low notes need a wave with strong overtones
// (sawtooth, square), so the pitch is heard through them.
const RICH = new Set(["sawtooth", "square"]);

test("notes stay in a range a phone speaker carries", () => {
  for (const song of Object.values(SONGS))
    for (const events of song.grid)
      for (const event of events) {
        const notes =
          event.midis ?? (event.midi === undefined ? [] : [event.midi]);
        const { wave } = SONG_DATA[song.id].voices[event.voice].timbre ?? {};
        for (const midi of notes) {
          assert.ok(
            midi >= 35 && midi <= 86,
            `${song.id} ${event.voice} ${midi}`,
          );
          if (midi < 48)
            assert.ok(RICH.has(wave), `${song.id} ${event.voice} ${wave}`);
        }
      }
});

test("holds extend the note, rests end it", () => {
  assert.deepEqual(parseLine("0--.4-"), [
    { step: 0, degree: 0, steps: 3 },
    { step: 4, degree: 4, steps: 2 },
  ]);
  assert.equal(midiOf(-1, SCALES.dorian, 50), 48);
  assert.equal(midiOf(7, SCALES.dorian, 50), 62);
});

test("the grid of a song covers its loop and starts every bar with a kick", () => {
  for (const song of Object.values(SONGS)) {
    assert.equal(song.grid.length, song.barSteps * song.bars);
    assert.equal(song.barSteps, song.stepsPerBeat * song.beatsPerBar);
    for (let bar = 0; bar < song.bars; bar++)
      assert.ok(
        song.grid[bar * song.barSteps].some((event) => event.drum === "kick"),
        `${song.id} bar ${bar}`,
      );
  }
});
