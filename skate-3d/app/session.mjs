// Shared, mutable state of the running page. One object so modules see the same values.
import { readTotalRecords } from "../meta/records.mjs";
import { recordScope } from "../meta/settings.mjs";
import { GameAudio } from "../audio/game-audio.mjs";
import { dailyCourse } from "../meta/daily.mjs";
import { readMissionState } from "../meta/mission-store.mjs";
import { newProgress } from "../meta/missions.mjs";
import { newChoices } from "../meta/unlocks.mjs";
import { storedSettings } from "./settings.mjs";

export const safeStorage = (action, fallback = null) => {
  try {
    return action(localStorage);
  } catch {
    return fallback;
  }
};

// Sound (phase 6): nothing is created before the first gesture (app/sound.mjs).
export const audio = new GameAudio();

export const session = {
  state: "loading",
  // State to return to after a pause: "playing" or, since spec 16, "angel".
  pausedFrom: "playing",
  // Seconds of the 3-2-1 still to run while paused (app/pause-flow.mjs), else null.
  countdown: null,
  // The "Erste Line" while it runs (app/tutorial-flow.mjs), else null.
  tutorial: null,
  run: null,
  recorder: null,
  finalResult: null,
  saved: false,
  accumulator: 0,
  lastTime: 0,
  visualTime: 0,
  kick: 0,
  hitStop: 0,
  crashAt: null,
  lastHud: 0,
  levelBannerUntil: 0,
  lastBlastSound: 0,
  mode: "endless",
  runDaily: null,
  // The best daily attempt riding along (meta/ghost-replay.mjs), else null.
  ghost: null,
  // Mission progress and the chosen board, trail and start world (meta/mission-store.mjs).
  missions: safeStorage(readMissionState, {
    progress: newProgress(),
    choices: newChoices(),
  }),
  // Counters of the current run (app/mission-flow.mjs).
  missionRun: null,
};

// Assist runs have their own record lists (spec 10): the run's tempo decides, on the start
// screen the setting does.
const assistScope = () =>
  session.state === "intro" || !session.run
    ? storedSettings().assist
    : session.run.tempoScale !== 1;

export const scope = () => {
  const base =
    session.mode === "daily"
      ? (session.runDaily || dailyCourse()).scope
      : "endless";
  return recordScope(base, { assist: assistScope() });
};

export function readLocalRecords() {
  try {
    return readTotalRecords(localStorage, scope());
  } catch {
    return [];
  }
}

export const best = () => readLocalRecords()[0]?.score || 0;
export const formatScore = (value) =>
  Math.floor(value).toString().padStart(4, "0");
