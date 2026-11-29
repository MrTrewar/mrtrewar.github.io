// Entry point: fills the text, builds the scene, loads the rider and wires all inputs.
import { wireKeyboard } from "../input/keyboard.mjs";
import { wireTouch } from "../input/touch.mjs";
import { buildAngelFigure, showAngelParts } from "../render/angel-figure.mjs";
import {
  angelView,
  buildAngelScene,
  resizeAngelScene,
} from "../render/angel-scene.mjs";
import { buildGhost } from "../render/ghost.mjs";
import { applyDeck, loadRider, riderScenes } from "../render/rider.mjs";
import { buildScene, precompileShaders, resizeScene } from "../render/scene.mjs";
import { buildAngelHud } from "../ui/angel-hud.mjs";
import { renderKeyTexts } from "../ui/help.mjs";
import { applyStrings, t } from "../ui/i18n.mjs";
import { applyLayout } from "../ui/layout.mjs";
import { renderProgress } from "../ui/boards.mjs";
import {
  closeBoards,
  closeHelp,
  openBoards,
  openHelp,
  updateMode,
} from "../ui/menus.mjs";
import { openEntry, submitEntry } from "../ui/result-card.mjs";
import { shareResult } from "../ui/share.mjs";
import { openSettings, wireSettings } from "../ui/settings.mjs";
import { wireUpdateNotice } from "../ui/update-notice.mjs";
import { buildViews } from "../ui/views/index.mjs";
import { $ } from "./dom.mjs";
import { animate } from "./loop.mjs";
import { pause, resume } from "./pause-flow.mjs";
import { wireServiceWorker } from "./service-worker.mjs";
import { session } from "./session.mjs";
import { wireSound } from "./sound.mjs";
import {
  launchRun,
  refreshStartScreen,
  resetRun,
  showError,
  showIntro,
  start,
} from "./states.mjs";
import {
  beginTutorial,
  chooseAfterTutorial,
  skipTutorial,
} from "./tutorial-flow.mjs";

export { inspectGame } from "./inspect.mjs";

const CARD_CONTROLS = "button,a,input,label,form,.leaderboard";

const on = (id, handler) => $(id).addEventListener("click", handler);

// "Erste Line" from the menu (spec 10: also after it was done once).
function startTutorial() {
  if (session.state !== "intro") return;
  beginTutorial(0);
  launchRun();
}

function wireTutorial() {
  on("tutorial-toggle", startTutorial);
  on("tutorial-skip", skipTutorial);
  on("tutorial-start", () => chooseAfterTutorial("start"));
  on("tutorial-menu", () => chooseAfterTutorial("menu"));
}

function wireDialogs() {
  on("help-toggle", openHelp);
  on("boards-toggle", openBoards);
  for (const id of ["help-close", "help-close-top"]) on(id, closeHelp);
  for (const id of ["boards-close", "boards-close-top"]) on(id, closeBoards);
  for (const id of ["settings-open", "pause-settings"]) on(id, openSettings);
}

function wireButtons() {
  for (const id of ["start", "retry"]) on(id, start);
  // In the tutorial NEU STARTEN becomes ÜBERSPRINGEN (ui/tutorial.mjs).
  on("pause-restart", () => (session.tutorial ? skipTutorial() : start()));
  on("pause", pause);
  on("resume", resume);
  for (const button of document.querySelectorAll("[data-mode]")) {
    button.addEventListener("click", () => {
      if (session.state !== "intro") return;
      session.mode = button.dataset.mode;
      refreshStartScreen();
    });
  }
  $("back-menu").addEventListener("click", showIntro);
  on("share", shareResult);
  // A tap on the result card outside its controls starts the next run (spec 3.7).
  $("end").addEventListener("click", (event) => {
    if (event.target.closest(CARD_CONTROLS)) return;
    start();
  });
  $("pause-menu").addEventListener("click", showIntro);
  wireDialogs();
  wireTutorial();
  $("open-entry").addEventListener("click", openEntry);
  $("entry").addEventListener("submit", submitEntry);
  $("name").addEventListener("input", () => $("name").setCustomValidity(""));
}

function wireWindow() {
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
  });
  window.addEventListener("blur", pause);
  window.addEventListener("resize", () => {
    applyLayout();
    if (angelView.active) resizeAngelScene();
    else resizeScene();
  });
  // A lost GPU context pauses the run; three.js rebuilds its state once the context is back.
  $("world").addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    pause();
  });
  $("world").addEventListener("webglcontextrestored", precompileAll);
}

// Rider and angel scenes link with the skate scenes before the first run (spec 7.8).
function precompileAll() {
  const { backdrop, play, overlay, camera } = angelView;
  showAngelParts(true);
  precompileShaders([
    ...riderScenes(),
    [backdrop, camera],
    [play, camera],
    [overlay, camera],
  ]);
  showAngelParts(false);
}

async function init() {
  buildViews();
  applyLayout();
  applyStrings();
  renderKeyTexts();
  try {
    buildScene();
    buildAngelScene();
    buildAngelHud();
    await loadRider();
    buildAngelFigure();
    buildGhost();
    applyDeck();
    resetRun();
    precompileAll();
    wireButtons();
    wireKeyboard();
    wireSettings();
    wireTouch();
    wireWindow();
    wireSound();
    wireUpdateNotice();
    renderProgress();
    session.state = "intro";
    $("start").disabled = false;
    updateMode();
    $("load-status").textContent = t("intro.loadReady");
    session.lastTime = performance.now();
    requestAnimationFrame(animate);
    wireServiceWorker();
  } catch (error) {
    showError(t("error.loadFailed"));
    // Surfaces the cause in developer tools without a console call in production code.
    globalThis.reportError?.(error);
  }
}

init();
