// Run lifecycle: intro → playing ⇄ paused → crashing → over, plus the error state. With the angel
// section (spec 16): crashing → angel ⇄ paused → over, the card shows the summed score.
import {
  completeChallenges,
  dailyCourse,
  readGhost,
  saveGhost,
  saveProgress,
} from "../progress.mjs";
import {
  CARD_AFTER,
  CRASH_DURATION,
  RESTART_AFTER,
} from "../crash-sequence.mjs";
import { clearAngelInput } from "../input/angel-input.mjs";
import { clearHeld } from "../input/held-actions.mjs";
import { releaseAllEntities } from "../render/entities.mjs";
import { updateCamera, updatePalette, view } from "../render/scene.mjs";
import { ReplayRecorder } from "../sim/replay.mjs";
import { Run } from "../sim/run.mjs";
import { updateHud } from "../ui/hud.mjs";
import { clearFloats } from "../ui/float-points.mjs";
import { onRunEvent } from "../ui/run-callouts.mjs";
import { t } from "../ui/i18n.mjs";
import { renderProgress, renderRecords, updateMode } from "../ui/menus.mjs";
import {
  qualifiesForBoard,
  renderResult,
  renderRunReport,
} from "../ui/result-card.mjs";
import { afterCrashKey } from "../angel/transition.mjs";
import { renderAngelResult } from "../ui/angel-card.mjs";
import {
  angelEnabled,
  angelStep,
  beginAngel,
  skipAngel,
  teardownAngel,
} from "./angel-flow.mjs";
import { $ } from "./dom.mjs";
import { randomRunSeed, seedFromQuery } from "./query-options.mjs";
import { onJuiceEvent } from "./juice.mjs";
import { audio, best, safeStorage, session } from "./session.mjs";
import { settings } from "./settings.mjs";

const RUN_PANELS = [
  "end",
  "hud",
  "pause-panel",
  "touch-controls",
  "coach",
  "run-strip",
];

export function showError(message) {
  session.state = "error";
  audio.silence();
  $("error-message").textContent = message;
  $("error").hidden = false;
  $("intro").hidden = true;
  $("pause").disabled = true;
}

export function resetRun() {
  teardownAngel();
  releaseAllEntities();
  view.effects.reset();
  session.lastBlastSound = 0;
  view.world.setLevel(0);
  session.levelBannerUntil = 0;
  $("level-banner").hidden = true;
  document.body.dataset.level = "jungle";
  updatePalette(0, true);
  session.runDaily = session.mode === "daily" ? dailyCourse() : null;
  session.run = new Run(
    session.runDaily?.seed ?? seedFromQuery(location.search) ?? randomRunSeed(),
    onEvent,
  );
  session.recorder = new ReplayRecorder(session.run);
  session.ghostData = session.runDaily
    ? safeStorage((storage) => readGhost(storage, session.runDaily.day))
    : null;
  session.ghostCursor = 0;
  session.replayFrames = [[0, 0, 0, 0]];
  session.nextReplayTime = 0.1;
  $("quality").textContent = "";
  $("ghost-label").textContent = session.ghostData ? t("hud.ghost") : "";
  clearHeld();
  Object.assign(session, {
    finalResult: null,
    saved: false,
    accumulator: 0,
    kick: 0,
    hitStop: 0,
    lastHud: 0,
    crashAt: null,
  });
  clearFloats();
  updateHud();
  $("entry").hidden = true;
  $("entry").reset();
  $("save-status").textContent = "";
  $("open-entry").hidden = false;
  $("trick").classList.remove("visible");
  $("trick").textContent = "";
  session.trickUntil = 0;
}

// Seconds since the crash (null outside a crash or the result card).
export const crashAge = () =>
  session.crashAt === null ? null : session.visualTime - session.crashAt;

export const canRestart = () =>
  session.state === "over" ||
  (session.state === "crashing" &&
    !angelEnabled() &&
    crashAge() >= RESTART_AFTER);

// Space, Enter or a tap after a crash: skip the angel section, or start the next run.
export function afterCrashInput() {
  if (session.crashAt === null) return;
  const step =
    session.state === "over"
      ? "card"
      : angelStep() === "transition"
        ? "transition"
        : "shooter";
  const action = afterCrashKey({ age: crashAge(), step, angel: angelEnabled() });
  if (action === "skip") skipAngel();
  if (action === "restart") start();
}

export function showIntro() {
  if (session.state !== "paused" && !canRestart()) return;
  clearHeld();
  session.state = "intro";
  session.runDaily = null;
  resetRun();
  for (const id of RUN_PANELS) $(id).hidden = true;
  $("intro").hidden = false;
  $("pause").disabled = true;
  document.body.classList.remove("playing");
  updateMode();
  renderProgress();
}

export function start() {
  const allowed =
    ["intro", "over", "paused"].includes(session.state) || canRestart();
  if (!allowed) return;
  resetRun();
  session.state = "playing";
  session.crashAt = null;
  updateCamera(0, true);
  for (const id of ["intro", "end", "pause-panel"]) $(id).hidden = true;
  for (const id of ["hud", "touch-controls", "coach"]) $(id).hidden = false;
  $("pause").disabled = false;
  $("pause").textContent = t("toolbar.pauseRunning");
  document.body.classList.add("playing");
  $("run-strip").hidden = false;
  document.activeElement?.blur();
  audio.hit("jump");
}

export function pause() {
  if (session.state !== "playing" && session.state !== "angel") return;
  session.pausedFrom = session.state;
  clearHeld();
  clearAngelInput();
  audio.silence();
  session.state = "paused";
  session.accumulator = 0;
  $("pause-panel").hidden = false;
  $("touch-controls").hidden = true;
  $("coach").hidden = true;
  updateHud();
  $("resume").focus({ preventScroll: true });
}

export function resume() {
  if (session.state !== "paused") return;
  session.state = session.pausedFrom || "playing";
  session.lastTime = performance.now();
  session.accumulator = 0;
  $("pause-panel").hidden = true;
  $("touch-controls").hidden = session.state === "angel";
  document.activeElement?.blur();
}

// Books the skate part at the crash: progress and daily ghost (skate points); the card stays hidden.
function bookSkate() {
  const { run } = session;
  const previousUnlocks = session.progress.unlocked.length;
  session.progress = completeChallenges(session.progress, run.stats);
  const progressSaved = safeStorage((storage) => {
    saveProgress(storage, session.progress);
    return true;
  }, false);
  const ghostSaved = session.runDaily
    ? safeStorage(
        (storage) =>
          saveGhost(
            storage,
            session.runDaily.day,
            run.score,
            session.replayFrames,
          ),
        false,
      )
    : false;
  renderRunReport(run, {
    unlockedNew: session.progress.unlocked.length > previousUnlocks,
    ghostSaved,
    progressSaved,
  });
  renderProgress();
  return Object.freeze({
    score: run.score,
    distance: Math.floor(run.distance),
    combo: run.bestCombo,
    bestLine: run.bestLine,
  });
}

// The result for the card and the records: the skate result, or since spec 16 skate + angel.
function showResult(result) {
  const { run } = session;
  session.finalResult = result;
  renderResult({ result, run, isBest: result.score > best() });
  renderAngelResult(result);
  renderRecords();
  // The name field appears only for a place in the local top 5 (spec 3.7), and only on request.
  $("open-entry").hidden = !qualifiesForBoard(result.score);
}

// End of the angel section or its skip: the summed card, the next key restarts at once.
function finishAngel(result) {
  showResult(result);
  session.state = "over";
  $("end").hidden = false;
  document.activeElement?.blur();
}

// Crash timeline, called every frame: card slides in at 0.15 s, the run is over at 0.9 s.
export function updateCrash() {
  const age = crashAge();
  if (age === null || session.state !== "crashing" || angelEnabled()) return;
  if (age >= CARD_AFTER && $("end").hidden) $("end").hidden = false;
  if (age >= CRASH_DURATION) session.state = "over";
}

function onCrash() {
  const { run } = session;
  clearHeld();
  session.state = "crashing";
  session.crashAt = session.visualTime;
  session.kick = settings.reducedMotion ? 0 : 0.3;
  view.effects.crash(run.y, 0);
  session.lastBlastSound = 1;
  audio.hit("crash");
  $("touch-controls").hidden = true;
  $("coach").hidden = true;
  $("pause").disabled = true;
  $("trick").classList.remove("visible");
  $("quality").textContent = "";
  // Keys go to the game, not to a focused button: Space and Enter restart from 0.4 s.
  document.activeElement?.blur();
  const skate = bookSkate();
  if (angelEnabled()) beginAngel(skate, finishAngel);
  else showResult(skate);
}

export function onEvent(event) {
  onRunEvent(event);
  onJuiceEvent(event);
  if (event.type === "crash") onCrash();
}
