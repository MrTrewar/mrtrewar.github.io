// The best daily attempt as an input log (spec 12): seed, tick count and every key change. The
// ghost is played back by a second simulation (meta/ghost-replay.mjs), so it shows the tricks of
// that run. Stored data is checked on every read (shape, limits, rules, course revision, day and
// seed); anything else is dropped. The log is data only: codes of the five actions, never code.
import { COURSE_REVISION, RULESET } from "../sim/constants.mjs";
import { isValidLog } from "../sim/replay.mjs";
import { isDay } from "./daily.mjs";

export const GHOST_KEY = `jungle-ride:${RULESET}:${COURSE_REVISION}:ghost`;
export const GHOST_VERSION = 2;
// 30 minutes of ticks, the recorder's entry limit and a score no run reaches.
export const GHOST_LIMITS = Object.freeze({
  ticks: 60 * 60 * 30,
  entries: 20000,
  score: 100000000,
});

const isCount = (value, most) =>
  Number.isSafeInteger(value) && value >= 0 && value <= most;

// The attempt as it may be stored and replayed, else null. daily: { day, seed } of the course.
export function checkGhost(data, daily) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  const { version, rules, course, day, seed, score, distance, ticks, log } =
    data;
  if (version !== GHOST_VERSION) return null;
  if (rules !== RULESET || course !== COURSE_REVISION) return null;
  if (!isDay(day) || day !== daily.day || seed !== daily.seed) return null;
  if (!isCount(score, GHOST_LIMITS.score)) return null;
  if (!isCount(ticks, GHOST_LIMITS.ticks) || ticks === 0) return null;
  if (!Number.isFinite(distance) || distance < 0) return null;
  if (!isValidLog(log) || log.length > GHOST_LIMITS.entries) return null;
  if (log.length && log.at(-1)[0] > ticks) return null;
  return Object.freeze({ day, seed, score, distance, ticks, log });
}

export function parseGhost(text, daily) {
  try {
    return checkGhost(JSON.parse(text), daily);
  } catch {
    return null;
  }
}

export function readGhost(storage, daily) {
  try {
    return parseGhost(storage.getItem(GHOST_KEY) ?? "null", daily);
  } catch {
    return null;
  }
}

// attempt: { score, distance, ticks, log }. Stores it when it is valid and beats the stored one.
export function saveGhost(storage, daily, attempt) {
  const ghost = checkGhost(
    {
      version: GHOST_VERSION,
      rules: RULESET,
      course: COURSE_REVISION,
      day: daily.day,
      seed: daily.seed,
      ...attempt,
    },
    daily,
  );
  if (!ghost) return false;
  const old = readGhost(storage, daily);
  if (old && old.score >= ghost.score) return false;
  storage.setItem(
    GHOST_KEY,
    JSON.stringify({
      version: GHOST_VERSION,
      rules: RULESET,
      course: COURSE_REVISION,
      ...ghost,
    }),
  );
  return true;
}
