// Stored mission progress and choices of one browser: { version, progress, choices }. Read with a
// check of every field (meta/missions.mjs checkProgress, meta/unlocks.mjs checkChoices). A browser
// without this key played before the missions existed: its unlocked board colours and its chosen
// board are taken over once from the progress of the board challenges; that old data stays where
// it is and is not read again once the new key is written.
import { RULESET } from "../sim/constants.mjs";
import { checkProgress, newProgress } from "./missions.mjs";
import { checkChoices, choicesFromLegacy } from "./unlocks.mjs";

export const MISSIONS_KEY = `jungle-ride:${RULESET}:missions`;
export const MISSIONS_VERSION = 1;
// Board challenges of ride-v5 until phase 7, and of side-jungle-v4 before that.
export const CHALLENGE_KEYS = Object.freeze([
  `jungle-ride:${RULESET}:progress`,
  "jungle-ride:side-jungle-v4:progress",
]);

const freshState = (choices = checkChoices(null, 0)) =>
  Object.freeze({ progress: newProgress(), choices });

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

// { unlocked, selected } of the board challenges: the ride-v5 key, else the one of v4.
function readChallenges(storage) {
  const stored = CHALLENGE_KEYS.map((key) => storage.getItem(key)).find(
    (text) => text !== null,
  );
  const data = parseJson(stored ?? "null");
  return {
    unlocked: Array.isArray(data?.unlocked) ? data.unlocked : [],
    selected: data?.selected,
  };
}

export function parseMissionState(text) {
  const data = parseJson(text);
  if (!data || typeof data !== "object" || data.version !== MISSIONS_VERSION)
    return freshState();
  const progress = checkProgress(data.progress);
  return Object.freeze({
    progress,
    choices: checkChoices(data.choices, progress.level),
  });
}

export function readMissionState(storage) {
  try {
    const text = storage.getItem(MISSIONS_KEY);
    if (text !== null) return parseMissionState(text);
    return freshState(choicesFromLegacy(readChallenges(storage)));
  } catch {
    return freshState();
  }
}

export function saveMissionState(storage, state) {
  try {
    storage.setItem(
      MISSIONS_KEY,
      JSON.stringify({ version: MISSIONS_VERSION, ...state }),
    );
    return true;
  } catch {
    return false;
  }
}
