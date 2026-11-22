// Settings (spec 10): stored per browser, broken data falls back field by field, reduced motion
// follows the system until the player chooses, assist runs count on their own record list.
import assert from "node:assert/strict";
import test from "node:test";

import {
  ASSIST_TEMPO,
  DEFAULT_SETTINGS,
  SETTINGS_KEY,
  changeSettings,
  motionReduced,
  readSettings,
  recordScope,
  saveSettings,
  tempoScaleOf,
} from "../meta/settings.mjs";
import { readTotalRecords, writeTotalRecord } from "../meta/records.mjs";

const memoryStorage = (initial = {}) => {
  const data = { ...initial };
  return {
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = String(value);
    },
    data,
  };
};

test("settings survive a reload", () => {
  const storage = memoryStorage();
  const changed = changeSettings(DEFAULT_SETTINGS, {
    sound: true,
    effects: 40,
    assist: true,
    reducedMotion: false,
  });
  assert.equal(saveSettings(storage, changed), true);
  assert.deepEqual(readSettings(storage), changed);
});

test("broken or partial data keeps the defaults for the broken fields", () => {
  assert.deepEqual(
    readSettings(memoryStorage({ [SETTINGS_KEY]: "{kaputt" })),
    DEFAULT_SETTINGS,
  );
  const partial = readSettings(
    memoryStorage({
      [SETTINGS_KEY]: '{"sound":true,"effects":400,"assist":"ja"}',
    }),
  );
  assert.equal(partial.sound, true);
  assert.equal(partial.effects, DEFAULT_SETTINGS.effects);
  assert.equal(partial.assist, false);
  assert.equal(readSettings(null), DEFAULT_SETTINGS);
});

test("invalid changes are ignored", () => {
  const next = changeSettings(DEFAULT_SETTINGS, { effects: -3, nonsense: 1 });
  assert.deepEqual(next, DEFAULT_SETTINGS);
});

test("reduced motion follows the system until the player chooses", () => {
  assert.equal(motionReduced(DEFAULT_SETTINGS, true), true);
  assert.equal(motionReduced(DEFAULT_SETTINGS, false), false);
  const off = changeSettings(DEFAULT_SETTINGS, { reducedMotion: false });
  assert.equal(motionReduced(off, true), false);
});

test("assist runs at 80 % and counts on its own record list", () => {
  const assist = changeSettings(DEFAULT_SETTINGS, { assist: true });
  assert.equal(tempoScaleOf(assist), ASSIST_TEMPO);
  assert.equal(tempoScaleOf(DEFAULT_SETTINGS), 1);
  const storage = memoryStorage();
  const result = { score: 900, skate: 900, angel: 0, distance: 400 };
  writeTotalRecord(storage, "Gero", result, recordScope("endless", assist));
  assert.equal(readTotalRecords(storage, "endless").length, 0);
  assert.equal(
    readTotalRecords(storage, recordScope("endless", assist))[0].score,
    900,
  );
  assert.equal(recordScope("endless", DEFAULT_SETTINGS), "endless");
});
