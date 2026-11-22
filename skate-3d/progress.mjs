// Board colours, daily course and the daily ghost. ride-v5 stores under its own keys; unlocked
// board colours of side-jungle-v4 are taken over once, the old data is never deleted.
import { STRINGS } from "./i18n/strings.de.mjs";
import { COURSE_REVISION, RULESET } from "./sim/constants.mjs";

const PREFIX = `jungle-ride:${RULESET}`;
const COURSE_PREFIX = `${PREFIX}:${COURSE_REVISION}`;
export const LEGACY_PROGRESS_KEY = "jungle-ride:side-jungle-v4:progress";
export const PROGRESS_KEY = `${PREFIX}:progress`;

// `stat` is the run statistic that counts; the ids stay those of ride-v4 so unlocks carry over.
export const CHALLENGES = Object.freeze(
  [
    { id: "rails", stat: "rails", target: 3, color: "#a1f3e2", name: "RIVER" },
    {
      id: "perfect",
      stat: "perfect",
      target: 5,
      color: "#ffca82",
      name: "SUNSET",
    },
    {
      id: "risky",
      stat: "specials",
      target: 3,
      color: "#f29fb0",
      name: "BLOOM",
    },
  ].map((challenge) =>
    Object.freeze({
      ...challenge,
      name: STRINGS.boards.names[challenge.id],
      label: STRINGS.boards.challenges[challenge.id],
    }),
  ),
);

export function dailyCourse(date = new Date()) {
  const day = date.toISOString().slice(0, 10);
  let seed = 2166136261;
  for (const character of `${RULESET}:${COURSE_REVISION}:${day}`)
    seed = Math.imul(seed ^ character.charCodeAt(0), 16777619) >>> 0;
  return { day, seed: seed || 1, scope: `daily:${day}:${COURSE_REVISION}` };
}

function parseProgress(text) {
  const data = JSON.parse(text || "{}");
  const unlocked = Array.isArray(data.unlocked)
    ? data.unlocked.filter((id) => CHALLENGES.some((c) => c.id === id))
    : [];
  const selected =
    data.selected === "default" || unlocked.includes(data.selected)
      ? data.selected
      : "default";
  return { unlocked: [...new Set(unlocked)], selected };
}

export function readProgress(storage) {
  try {
    const current = storage.getItem(PROGRESS_KEY);
    return parseProgress(current ?? storage.getItem(LEGACY_PROGRESS_KEY));
  } catch {
    return { unlocked: [], selected: "default" };
  }
}

export function saveProgress(storage, progress) {
  storage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

export function completeChallenges(progress, stats) {
  const reached = CHALLENGES.filter((c) => stats[c.stat] >= c.target);
  const unlocked = [
    ...new Set([...progress.unlocked, ...reached.map((c) => c.id)]),
  ];
  return { ...progress, unlocked };
}

const MAX_FRAMES = 12000;
const validFrame = (frame, index, frames) =>
  Array.isArray(frame) &&
  frame.length === 4 &&
  frame.every(Number.isFinite) &&
  frame[0] >= 0 &&
  frame[1] >= 0 &&
  Math.abs(frame[2]) <= 50 &&
  Math.abs(frame[3]) <= 20 &&
  (!index || frame[0] > frames[index - 1][0]);

export function readGhost(storage, day) {
  try {
    const ghost = JSON.parse(
      storage.getItem(`${COURSE_PREFIX}:ghost`) || "null",
    );
    if (ghost?.day !== day || !Number.isSafeInteger(ghost.score)) return null;
    if (ghost.score < 0 || !Array.isArray(ghost.frames)) return null;
    const { frames } = ghost;
    if (!frames.length || frames.length > MAX_FRAMES) return null;
    return frames.every(validFrame) ? ghost : null;
  } catch {
    return null;
  }
}

export function saveGhost(storage, day, score, frames) {
  const old = readGhost(storage, day);
  if (!frames.length || (old && old.score >= score)) return false;
  storage.setItem(
    `${COURSE_PREFIX}:ghost`,
    JSON.stringify({ day, score, frames: frames.slice(0, MAX_FRAMES) }),
  );
  return true;
}

// Frames: [time, distance, offset, y]; the offset is 0 since ride-v5 (world position only).
export function ghostAt(frames, time, cursor = 0) {
  if (!frames?.length || time > frames.at(-1)[0]) return null;
  let index = cursor;
  while (index + 1 < frames.length && frames[index + 1][0] < time) index++;
  const a = frames[index];
  const b = frames[Math.min(index + 1, frames.length - 1)];
  const share = Math.max(0, Math.min(1, (time - a[0]) / (b[0] - a[0] || 1)));
  return {
    cursor: index,
    distance: a[1] + (b[1] - a[1]) * share,
    x: a[2] + (b[2] - a[2]) * share,
    y: a[3] + (b[3] - a[3]) * share,
  };
}
