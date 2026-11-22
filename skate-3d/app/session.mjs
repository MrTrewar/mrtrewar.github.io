// Shared, mutable state of the running page. One object so modules see the same values.
import { readTotalRecords } from "../meta/records.mjs";
import { SkateAudio } from "../skate-audio.mjs";
import { dailyCourse, readProgress } from "../progress.mjs";

export const safeStorage = (action, fallback = null) => {
  try {
    return action(localStorage);
  } catch {
    return fallback;
  }
};

export const audio = new SkateAudio();

export const session = {
  state: "loading",
  // State to return to after a pause: "playing" or, since spec 16, "angel".
  pausedFrom: "playing",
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
  trickUntil: 0,
  lastHud: 0,
  levelBannerUntil: 0,
  lastBlastSound: 0,
  mode: "endless",
  runDaily: null,
  ghostData: null,
  ghostCursor: 0,
  replayFrames: [],
  nextReplayTime: 0.1,
  progress: safeStorage(readProgress, { unlocked: [], selected: "default" }),
};

export const scope = () =>
  session.mode === "daily"
    ? (session.runDaily || dailyCourse()).scope
    : "endless";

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
