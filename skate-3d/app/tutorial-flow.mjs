// Flow of the "Erste Line" (spec 10): the first run of a browser, later from the menu. Lessons on
// a fixed course (meta/tutorial.mjs); a fall restarts the lesson (no angel section, no card), the
// flip lesson repeats without a clean trick landing. Runs here never touch records, progress or
// the daily ghost. After the last lesson a dialog offers the first real run or the menu.
import {
  LESSONS,
  TUTORIAL_SEED,
  countsAsClean,
  currentLesson,
  finalStep,
  isDone,
  lessonPassed,
  markDone,
  scriptFrom,
} from "../meta/tutorial.mjs";
import { clearHeld } from "../input/held-actions.mjs";
import { closeDialog, openDialog } from "../ui/dialogs.mjs";
import { showLesson, showTutorialUi } from "../ui/tutorial.mjs";
import { $ } from "./dom.mjs";
import { dropCountdown } from "./pause-flow.mjs";
import { safeStorage, session } from "./session.mjs";
import { crashAge, launchRun, showIntro } from "./states.mjs";

const NOTICE_SECONDS = 2.5;
// A fall shows its bursts this long, then the lesson starts again.
export const RETRY_AFTER = 0.7;
export const RETRY_KEY_AFTER = 0.4;

const storage = () => safeStorage((value) => value);
const seen = { value: false };
// Without storage the page cannot remember the tutorial, so it is not forced on every visit then.
export const tutorialPending = () =>
  !seen.value && storage() !== null && !isDone(storage());

function rememberDone() {
  seen.value = true;
  markDone(storage());
}

export function beginTutorial(from = 0) {
  session.tutorial = {
    from,
    lesson: from,
    clean: 0,
    notice: null,
    noticeUntil: 0,
    share: 0,
  };
}

export function endTutorial() {
  session.tutorial = null;
  showTutorialUi(false);
}

// Seed and options of the next run while the tutorial is on (app/states.mjs resetRun).
export function tutorialRun() {
  const { tutorial } = session;
  if (!tutorial) return null;
  return {
    seed: TUTORIAL_SEED,
    options: { script: scriptFrom(tutorial.from) },
  };
}

export function onTutorialEvent(event) {
  const { tutorial } = session;
  if (tutorial && event.type === "land" && countsAsClean(event.landing))
    tutorial.clean += 1;
}

function restartLesson(lesson, notice) {
  Object.assign(session.tutorial, {
    from: lesson,
    lesson,
    clean: 0,
    notice,
    noticeUntil: session.visualTime + NOTICE_SECONDS,
  });
  launchRun();
}

// Space, Enter or a tap after a fall in the tutorial: the lesson again without waiting.
export function retryNow() {
  if (session.tutorial && crashAge() >= RETRY_KEY_AFTER)
    restartLesson(session.tutorial.lesson, "retry");
}

const choice = { value: null };

function finishTutorial() {
  rememberDone();
  clearHeld();
  session.state = "finished";
  $("touch-controls").hidden = true;
  $("pause").disabled = true;
  $("tutorial-skip").hidden = true;
  choice.value = null;
  openDialog("tutorial-done", {
    focus: "tutorial-start",
    locked: true,
    onClose: () => {
      endTutorial();
      if (choice.value === "start") launchRun();
      else showIntro();
    },
  });
}

export function chooseAfterTutorial(value) {
  choice.value = value;
  closeDialog("tutorial-done");
}

// Skip from the band button or the pause dialog: counts as seen, the real run starts at once.
export function skipTutorial() {
  if (!session.tutorial) return;
  rememberDone();
  endTutorial();
  dropCountdown();
  launchRun();
}

// Share of the whole tutorial behind the rider, for the stage line.
function progressShare(run, tutorial) {
  const support = run.entities.find((entity) => entity.id === run.support);
  const before = scriptFrom(0).length - scriptFrom(tutorial.from).length;
  const step = support?.step ?? 0;
  return Math.min(1, (before + step) / scriptFrom(0).length);
}

// Every frame: lesson changes, the lesson check, the fall, the end of the line.
export function updateTutorial() {
  const { tutorial, run } = session;
  if (!tutorial) return;
  if (session.state === "crashing") {
    if (crashAge() >= RETRY_AFTER) restartLesson(tutorial.lesson, "retry");
    return;
  }
  if (session.state !== "playing") return;
  const support = run.entities.find((entity) => entity.id === run.support);
  if (support?.step === finalStep(tutorial.from)) {
    finishTutorial();
    return;
  }
  const lesson = currentLesson(run, tutorial.from, tutorial.lesson);
  if (lesson > tutorial.lesson) {
    if (!lessonPassed(tutorial.lesson, tutorial.clean)) {
      restartLesson(tutorial.lesson, "clean");
      return;
    }
    Object.assign(tutorial, { lesson, clean: 0, notice: null });
  }
  if (tutorial.notice && session.visualTime >= tutorial.noticeUntil)
    tutorial.notice = null;
  tutorial.share = progressShare(run, tutorial);
  showLesson(tutorial.lesson, tutorial.notice);
}

