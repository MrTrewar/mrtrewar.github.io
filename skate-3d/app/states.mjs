// Run lifecycle: intro → playing ⇄ paused → crashing → over, plus the error state.
import {
  completeChallenges,
  dailyCourse,
  readGhost,
  saveGhost,
  saveProgress,
} from "../progress.mjs";
import { clearMovement } from "../input/movement.mjs";
import { releaseAllEntities } from "../render/entities.mjs";
import { updateCamera, updatePalette, view } from "../render/scene.mjs";
import { Run } from "../simulation.mjs";
import { announce, updateHud } from "../ui/hud.mjs";
import { t } from "../ui/i18n.mjs";
import { renderProgress, renderRecords, updateMode } from "../ui/menus.mjs";
import { renderResult, renderRunReport } from "../ui/result-card.mjs";
import { $ } from "./dom.mjs";
import { randomRunSeed, seedFromQuery } from "./query-options.mjs";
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
  session.ghostData = session.runDaily
    ? safeStorage((storage) => readGhost(storage, session.runDaily.day))
    : null;
  session.ghostCursor = 0;
  session.replayFrames = [[0, 0, 0, 0]];
  session.nextReplayTime = 0.1;
  $("quality").textContent = "";
  $("ghost-label").textContent = session.ghostData ? t("hud.ghost") : "";
  clearMovement();
  Object.assign(session, {
    finalResult: null,
    saved: false,
    accumulator: 0,
    kick: 0,
    lastHud: 0,
  });
  updateHud();
  $("entry").hidden = true;
  $("entry").reset();
  $("save-status").textContent = "";
  $("open-entry").hidden = false;
  $("trick").classList.remove("visible");
  $("trick").textContent = "";
  session.trickUntil = 0;
}

export function showIntro() {
  if (!["over", "paused"].includes(session.state)) return;
  clearMovement();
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
  if (!["intro", "over", "paused"].includes(session.state)) return;
  resetRun();
  session.state = "playing";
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
  if (session.state !== "playing") return;
  clearMovement(false);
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
  session.state = "playing";
  session.lastTime = performance.now();
  session.accumulator = 0;
  $("pause-panel").hidden = true;
  $("touch-controls").hidden = false;
  document.activeElement?.blur();
}

export function finish() {
  if (session.state !== "crashing") return;
  const { run } = session;
  session.state = "over";
  const result = Object.freeze({
    score: run.score,
    distance: Math.floor(run.distance),
    combo: run.bestCombo,
    bestLine: run.bestLine,
  });
  session.finalResult = result;
  renderResult({ result, run, isBest: result.score > best() });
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
  $("end").hidden = false;
  $("touch-controls").hidden = true;
  $("coach").hidden = true;
  $("pause").disabled = true;
  renderRecords();
  $("open-entry").focus({ preventScroll: true });
}

function onCrash() {
  const { run } = session;
  clearMovement();
  session.state = "crashing";
  session.kick = settings.reducedMotion ? 0 : 0.3;
  view.effects.crash(run.y, -run.x);
  session.lastBlastSound = 1;
  audio.hit("crash");
  $("touch-controls").hidden = true;
  $("coach").hidden = true;
  $("pause").disabled = true;
  $("trick").classList.remove("visible");
  $("quality").textContent = "";
}

export function onEvent(event) {
  if (event.type === "score")
    announce(t("callouts.score", { label: event.label, points: event.points }));
  if (event.type === "jump") {
    $("quality").textContent = "";
    announce(event.trick.label);
    audio.hit("jump");
  }
  if (event.type === "speed")
    announce(t("callouts.speed", { speed: Math.round(event.speed * 3.6) }));
  if (event.type === "grind") audio.hit("grind");
  if (event.type === "land") {
    session.kick = 0.055;
    audio.hit("land");
  }
  if (event.type === "landed-trick" && event.trick) {
    $("quality").textContent = event.quality;
    if (event.quality === "PERFECT") audio.hit("perfect");
  }
  if (event.type === "bank") {
    announce(t("callouts.banked", { points: event.points }));
    audio.hit("bank");
  }
  if (event.type === "crash") onCrash();
}
