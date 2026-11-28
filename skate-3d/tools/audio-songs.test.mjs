// Songs as data (spec 9, phase 6): every line is valid and one bar long, each piece has its four
// voices, tempo and scale follow spec 9 (Dschungel breakbeat ~160, Neon synthwave ~100, Dünen
// Phrygian ~110) and the notes stay in a range a phone speaker can carry.
import assert from "node:assert/strict";
import test from "node:test";

import { lineProblems, midiOf, parseLine } from "../audio/notation.mjs";
import { DRUMS, SCALES, VOICES } from "../audio/songs/compile.mjs";
import { SONG_DATA, SONGS, songOfWorld } from "../audio/songs/index.mjs";

const STEPS = 16;

test("every line is one bar of known characters", () => {
  for (const song of Object.values(SONG_DATA)) {
    assert.deepEqual(Object.keys(song.voices).sort(), [...VOICES].sort(), song.id);
    for (const drum of DRUMS)
      for (const line of song.voices.drums[drum])
        assert.deepEqual(lineProblems(line, STEPS, true), [], `${song.id} ${drum} ${line}`);
    for (const voice of ["bass", "pad", "lead"])
      for (const line of song.voices[voice].lines)
        assert.deepEqual(lineProblems(line, STEPS), [], `${song.id} ${voice} ${line}`);
  }
});

test("tempo and scale per world follow spec 9", () => {
  const { jungle, neon, dunes } = SONG_DATA;
  assert.ok(jungle.bpm >= 150 && jungle.bpm <= 170);
  assert.ok(neon.bpm >= 95 && neon.bpm <= 105);
  assert.ok(dunes.bpm >= 105 && dunes.bpm <= 115);
  assert.equal(dunes.scale, "phrygian");
  assert.deepEqual(SCALES.phrygian.slice(0, 2), [0, 1], "flat second");
  assert.deepEqual([0, 1, 2, 7].map(songOfWorld), ["jungle", "neon", "dunes", "jungle"]);
});

// Phone speakers barely play below ~150 Hz: low notes need a wave with strong overtones
// (sawtooth, square), so the pitch is heard through them.
const RICH = new Set(["sawtooth", "square"]);

test("notes stay in a range a phone speaker carries", () => {
  for (const song of Object.values(SONGS))
    for (const events of song.grid)
      for (const event of events) {
        const notes = event.midis ?? (event.midi === undefined ? [] : [event.midi]);
        const { wave } = SONG_DATA[song.id].voices[event.voice].timbre ?? {};
        for (const midi of notes) {
          assert.ok(midi >= 35 && midi <= 86, `${song.id} ${event.voice} ${midi}`);
          if (midi < 48) assert.ok(RICH.has(wave), `${song.id} ${event.voice} ${wave}`);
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
    for (let bar = 0; bar < song.bars; bar++)
      assert.ok(
        song.grid[bar * song.barSteps].some((event) => event.drum === "kick"),
        `${song.id} bar ${bar}`,
      );
  }
});
