// Daily line (spec 12): one course per UTC day for everybody, as many attempts as wanted, the
// best one counts. The seed comes from the date alone, so two browsers ride the same course
// without a server. Pure: the clock is passed in.
import { COURSE_REVISION, RULESET } from "../sim/constants.mjs";

export const DAY_MS = 24 * 60 * 60 * 1000;
const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const HASH_START = 2166136261;
const HASH_PRIME = 16777619;

export const dayOf = (date) => date.toISOString().slice(0, 10);

// A calendar day as stored or shared ("2026-11-28"); rejects 2026-13-40 and anything else.
export function isDay(text) {
  if (typeof text !== "string" || !DAY_PATTERN.test(text)) return false;
  const date = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && dayOf(date) === text;
}

const hashOf = (text) =>
  [...text].reduce(
    (hash, character) =>
      Math.imul(hash ^ character.charCodeAt(0), HASH_PRIME) >>> 0,
    HASH_START,
  );

// { day, seed, scope }: the course of the UTC day `date` falls on. Rules and course revision are
// part of the seed, so a rule change never meets an old ghost or record list.
export function dailyCourse(date = new Date()) {
  const day = dayOf(date);
  return Object.freeze({
    day,
    seed: hashOf(`${RULESET}:${COURSE_REVISION}:${day}`) || 1,
    scope: `daily:${day}:${COURSE_REVISION}`,
  });
}

// Milliseconds until the next UTC day begins (a full day at midnight sharp).
export const untilNextDay = (date = new Date()) =>
  DAY_MS - (((date.getTime() % DAY_MS) + DAY_MS) % DAY_MS);

const twoDigits = (value) => String(value).padStart(2, "0");

// { hours, minutes, seconds } as two-digit texts; a started second counts as a whole one.
export function countdownParts(milliseconds) {
  const total = Math.max(0, Math.ceil(milliseconds / 1000));
  return Object.freeze({
    hours: twoDigits(Math.floor(total / 3600)),
    minutes: twoDigits(Math.floor((total % 3600) / 60)),
    seconds: twoDigits(total % 60),
  });
}
