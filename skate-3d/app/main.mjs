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
import { renderHelpLists, renderQuickHelp } from "../ui/help.mjs";
import { applyStrings, t } from "../ui/i18n.mjs";
import { applyLayout } from "../ui/layout.mjs";
import {
  closeHelp,
  openHelp,
  renderProgress,
  updateMode,
  updateSoundButton,
} from "../ui/menus.mjs";
import { openEntry, submitEntry } from "../ui/result-card.mjs";
import { buildViews } from "../ui/views/index.mjs";
import { $ } from "./dom.mjs";
import { animate } from "./loop.mjs";
import { audio, session } from "./session.mjs";
import {
  pause,
  resetRun,
  resume,
  showError,
  showIntro,
  start,
} from "./states.mjs";

export { inspectGame } from "./inspect.mjs";

const CARD_CONTROLS = "button,a,input,label,form,.leaderboard";

function wireButtons() {
  for (const id of ["start", "retry", "pause-restart"])
    $(id).addEventListener("click", start);
  $("pause").addEventListener("click", pause);
  $("resume").addEventListener("click", resume);
  $("sound").addEventListener("click", async () => {
    await audio.enable(!audio.enabled);
    updateSoundButton();
  });
  for (const button of document.querySelectorAll("[data-mode]")) {
    button.addEventListener("click", () => {
      if (session.state !== "intro") return;
      session.mode = button.dataset.mode;
      session.runDaily = null;
      resetRun();
      updateMode();
    });
  }
  $("back-menu").addEventListener("click", showIntro);
  // A tap on the result card outside its controls starts the next run (spec 3.7).
  $("end").addEventListener("click", (event) => {
    if (event.target.closest(CARD_CONTROLS)) return;
    start();
  });
  $("pause-menu").addEventListener("click", showIntro);
  $("help-toggle").addEventListener("click", openHelp);
  $("help-close").addEventListener("click", closeHelp);
  $("help-close-top").addEventListener("click", closeHelp);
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
  renderHelpLists();
  renderQuickHelp();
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
    wireTouch();
    wireWindow();
    renderProgress();
    updateMode();
    session.state = "intro";
    $("start").disabled = false;
    $("start-label").textContent = t("intro.ready");
    $("load-status").textContent = t("intro.loadReady");
    session.lastTime = performance.now();
    requestAnimationFrame(animate);
  } catch (error) {
    showError(t("error.loadFailed"));
    // Surfaces the cause in developer tools without a console call in production code.
    globalThis.reportError?.(error);
  }
}

init();
