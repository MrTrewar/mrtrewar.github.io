// Daily line (meta/daily.mjs): one course per UTC day, the change of day and the countdown to it.
// The clock is passed in, no test reads the real time.
import assert from "node:assert/strict";
import test from "node:test";

import {
  DAY_MS,
  countdownParts,
  dailyCourse,
  isDay,
  untilNextDay,
} from "../meta/daily.mjs";
import { COURSE_REVISION } from "../sim/constants.mjs";

const at = (text) => new Date(text);

test("everybody rides the same course on one UTC day, whatever the time zone", () => {
  const evening = dailyCourse(at("2026-09-06T23:59:00Z"));
  const berlinNight = dailyCourse(at("2026-09-07T01:59:00+02:00"));
  assert.deepEqual(evening, berlinNight);
  assert.equal(evening.day, "2026-09-06");
});

test("the seed of the daily line stays the one players already rode", () => {
  // Pinned: the algorithm moved from progress.mjs to meta/daily.mjs in phase 7.
  assert.equal(dailyCourse(at("2026-11-28T12:00:00Z")).seed, 2294648829);
  assert.equal(dailyCourse(at("2026-09-06T23:59:00Z")).seed, 3253709218);
});

test("the course changes with the first millisecond of the next UTC day", () => {
  const last = dailyCourse(at("2026-11-28T23:59:59.999Z"));
  const first = dailyCourse(at("2026-11-29T00:00:00.000Z"));
  assert.equal(last.day, "2026-11-28");
  assert.equal(first.day, "2026-11-29");
  assert.notEqual(last.seed, first.seed);
});

test("every day of a year has its own seed", () => {
  const seeds = new Set();
  for (let day = 0; day < 365; day++)
    seeds.add(dailyCourse(new Date(Date.UTC(2026, 0, 1) + day * DAY_MS)).seed);
  assert.equal(seeds.size, 365);
});

test("the record scope of a daily line carries the day and the course revision", () => {
  assert.equal(
    dailyCourse(at("2026-09-06T10:00:00Z")).scope,
    `daily:2026-09-06:${COURSE_REVISION}`,
  );
});

test("the countdown runs to the next UTC midnight", () => {
  assert.equal(untilNextDay(at("2026-11-28T23:59:59.000Z")), 1000);
  assert.equal(untilNextDay(at("2026-11-28T12:00:00.000Z")), DAY_MS / 2);
});

test("at midnight sharp a whole day is left", () => {
  assert.equal(untilNextDay(at("2026-11-29T00:00:00.000Z")), DAY_MS);
});

test("the countdown shows hours, minutes and seconds with two digits", () => {
  assert.deepEqual(countdownParts(7 * 3600000 + 5 * 60000 + 9000), {
    hours: "07",
    minutes: "05",
    seconds: "09",
  });
});

test("a started second counts as a whole one and the countdown never goes below zero", () => {
  assert.equal(countdownParts(1).seconds, "01");
  assert.deepEqual(countdownParts(-5000), {
    hours: "00",
    minutes: "00",
    seconds: "00",
  });
});

test("only real calendar days pass as a day", () => {
  assert.equal(isDay("2026-11-28"), true);
  for (const text of [
    "2026-13-40",
    "2026-02-30",
    "28.11.2026",
    "",
    null,
    20261128,
  ])
    assert.equal(isDay(text), false, String(text));
});
