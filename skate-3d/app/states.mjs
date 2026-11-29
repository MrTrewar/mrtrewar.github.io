// Run lifecycle: intro → playing ⇄ paused → crashing → over, plus the error state. With the angel
// section (spec 16): crashing → angel ⇄ paused → over, the card shows the summed score. The
// tutorial (app/tutorial-flow.mjs): playing → crashing → playing (lesson again) → finished.
// Pause and the 3-2-1: app/pause-flow.mjs.
import {
  CARD_AFTER,
  CRASH_DURATION,
  RESTART_AFTER,
} from "../crash-sequence.mjs";
import { clearHeld } from "../input/held-actions.mjs";
import { dailyCourse } from "../meta/daily.mjs";
import { GhostReplay } from "../meta/ghost-replay.mjs";
import { readGhost, saveGhost } from "../meta/ghost-store.mjs";
import { releaseAllEntities } from "../render/entities.mjs";
import { updateCamera, view } from "../render/scene.mjs";
import { ReplayRecorder } from "../sim/replay.mjs";
import { resetBestCombo } from "../ui/best-combo.mjs";
import { resetHud, updateHud } from "../ui/hud.mjs";
import { clearFloats } from "../ui/float-points.mjs";
import { onRunEvent } from "../ui/run-callouts.mjs";
import { t } from "../ui/i18n.mjs";
import { offerLandscapeHint } from "../ui/layout.mjs";
import { renderProgress } from "../ui/boards.mjs";
import { renderRecords, updateMode } from "../ui/menus.mjs";
import {
  qualifiesForBoard,
  renderResult,
  renderRunReport,
} from "../ui/result-card.mjs";
import { afterCrashKey } from "../angel/transition.mjs";
import { renderAngelResult } from "../ui/angel-card.mjs";
import { resetRiderTags } from "../ui/rider-tags.mjs";
import { showLesson, showTutorialUi } from "../ui/tutorial.mjs";
import {
  angelEnabled,
  angelStep,
  beginAngel,
  skipAngel,
  teardownAngel,
} from "./angel-flow.mjs";
import { $ } from "./dom.mjs";
import { resetGate } from "./gate-flow.mjs";
import {
  beginMissionRun,
  bookMissions,
  onMissionEvent,
} from "./mission-flow.mjs";
import { dropCountdown } from "./pause-flow.mjs";
import { enterRunWorld, newRun } from "./new-run.mjs";
import { onJuiceEvent } from "./juice.mjs";
import { soundOfRunEvent } from "./sound-events.mjs";
import { audio, best, safeStorage, session } from "./session.mjs";
import { settings, storedSettings } from "./settings.mjs";
import {
  beginTutorial,
  endTutorial,
  onTutorialEvent,
  retryNow,
  tutorialPending,
  tutorialRun,
} from "./tutorial-flow.mjs";

const RUN_PANELS = ["end", "hud", "pause-panel", "touch-controls", "rider-tags"];

export function showError(message) {
  session.state = "error";
  audio.halt();
  $("error-message").textContent = message;
  $("error").hidden = false;
  $("intro").hidden = true;
  $("pause").disabled = true;
}

// `launch`: the run is about to be ridden (not the one standing on the start screen).
export function resetRun(launch = false) {
  teardownAngel();
  releaseAllEntities();
  view.effects.reset();
  session.lastBlastSound = 0;
  resetGate();
  resetHud();
  // The tutorial has its own fixed course; assist runs keep away from the daily ghost.
  const tutorial = tutorialRun();
  const assist = storedSettings().assist;
  session.runDaily =
    !tutorial && session.mode === "daily" ? dailyCourse() : null;
  session.run = newRun({
    tutorial,
    daily: session.runDaily,
    onEvent,
    startWorld: launch ? session.missions.choices.world : null,
  });
  beginMissionRun(launch && !tutorial);
  enterRunWorld(session.run, tutorial);
  session.recorder = new ReplayRecorder(session.run);
  const bestAttempt =
    session.runDaily && !assist
      ? safeStorage((storage) => readGhost(storage, session.runDaily))
      : null;
  session.ghost = bestAttempt ? new GhostReplay(bestAttempt) : null;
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
  resetRiderTags();
  resetBestCombo();
  updateHud();
  $("entry").hidden = true;
  $("entry").reset();
  $("save-status").textContent = "";
  $("open-entry").hidden = false;
}

// Seconds since the crash (null outside a crash or the result card).
export const crashAge = () =>
  session.crashAt === null ? null : session.visualTime - session.crashAt;

export const canRestart = () =>
  session.state === "over" ||
  (session.state === "crashing" &&
    !session.tutorial &&
    !angelEnabled() &&
    crashAge() >= RESTART_AFTER);

// Space, Enter or a tap after a crash: skip the angel section, or start the next run.
export function afterCrashInput() {
  if (session.crashAt === null) return;
  if (session.tutorial) {
    retryNow();
    return;
  }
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
  const allowed = ["paused", "finished"].includes(session.state) || canRestart();
  if (!allowed) return;
  clearHeld();
  dropCountdown();
  endTutorial();
  // A run left from the pause still counts for the missions.
  bookMissions();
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

// The start screen after a change of mode or of the UTC day: its standing run, records, texts.
export function refreshStartScreen() {
  if (session.state !== "intro") return;
  session.runDaily = null;
  resetRun();
  updateMode();
}

// A new run without the state checks of start(): the tutorial restarts its lesson from a fall.
export function launchRun() {
  bookMissions();
  resetRun(true);
  session.state = "playing";
  session.crashAt = null;
  dropCountdown();
  updateCamera(0, true);
  for (const id of ["intro", "end", "pause-panel"]) $(id).hidden = true;
  for (const id of ["hud", "touch-controls"]) $(id).hidden = false;
  $("pause").disabled = false;
  $("pause").textContent = t("toolbar.pauseRunning");
  document.body.classList.add("playing");
  const { tutorial } = session;
  showTutorialUi(Boolean(tutorial));
  if (tutorial) showLesson(tutorial.lesson, tutorial.notice);
  // The landscape hint waits for the first real run (in the tutorial the dock shows the lesson).
  else offerLandscapeHint(safeStorage((storage) => storage), session.visualTime);
  document.activeElement?.blur();
}

// From the start screen the first run of a browser is the tutorial (spec 10).
export function start() {
  const allowed =
    ["intro", "over", "paused"].includes(session.state) || canRestart();
  if (!allowed) return;
  if (session.state === "intro" && !session.tutorial && tutorialPending())
    beginTutorial(0);
  launchRun();
}

// Books the skate part at the crash: missions and daily ghost (skate points); the card stays hidden.
function bookSkate() {
  const { run } = session;
  const missions = bookMissions();
  // A log cut off at the recorder's limit would replay another run: no ghost then.
  const { log, limit } = session.recorder;
  const ghostSaved =
    session.runDaily && run.tempoScale === 1 && log.length < limit
      ? safeStorage(
          (storage) =>
            saveGhost(storage, session.runDaily, {
              score: run.score,
              distance: run.distance,
              ticks: run.ticks,
              log,
            }),
          false,
        )
      : false;
  renderRunReport({ missions, ghostSaved });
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
  renderResult({ result, run, best: best() });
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
  const waiting = session.state !== "crashing" || session.tutorial;
  if (age === null || waiting || angelEnabled()) return;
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
  // Phase 5: every fall ends on the ground of the world (river, wet street, sand).
  view.effects.splashGround(view.world.index, 0);
  session.lastBlastSound = 1;
  $("touch-controls").hidden = true;
  $("pause").disabled = true;
  // Keys go to the game, not to a focused button: Space and Enter restart from 0.4 s.
  document.activeElement?.blur();
  // A fall in the tutorial restarts the lesson (app/tutorial-flow.mjs): no card, nothing booked.
  if (session.tutorial) return;
  const skate = bookSkate();
  if (angelEnabled()) beginAngel(skate, finishAngel);
  else showResult(skate);
}

export function onEvent(event) {
  onRunEvent(event);
  soundOfRunEvent(event);
  onJuiceEvent(event);
  onTutorialEvent(event);
  onMissionEvent(event);
  if (event.type === "crash") onCrash();
}
