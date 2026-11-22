// In-game display (spec 10): score and stage at the top left, the stage line with its gate mark
// along the top edge, the flow bar with stage marks at the bottom left, and a short world line
// under the score when a new world arrives. Tricks, points and cues hang on the rider
// (ui/float-points.mjs, ui/rider-tags.mjs).
import { $ } from "../app/dom.mjs";
import { formatScore, session } from "../app/session.mjs";
import { view } from "../render/scene.mjs";
import { isRemix } from "../sim/chunks/sequencer.mjs";
import { FLOW, TEMPO } from "../sim/constants.mjs";
import { WORLDS } from "../worlds.mjs";
import { t } from "./i18n.mjs";
import { flowStageLabel } from "./trick-label.mjs";

const WORLD_LINE_SECONDS = 2.4;
const shown = new Map();

// Writes text or an attribute only when it changed (the HUD runs every 70 ms).
function write(id, value, attribute = null) {
  const key = `${id}:${attribute}`;
  if (shown.get(key) === value) return;
  shown.set(key, value);
  if (attribute) $(id).setAttribute(attribute, value);
  else $(id).textContent = value;
}

// In the tutorial the line shows the share of the whole "Erste Line" (app/tutorial-flow.mjs).
function updateTutorialLine(tutorial) {
  const share = tutorial.share;
  $("stage-fill").style.transform = `scaleX(${share.toFixed(3)})`;
  write("stage-line", String(Math.round(share * 100)), "aria-valuenow");
  write(
    "stage-line",
    t("tutorial.progress", { value: Math.round(share * 100) }),
    "aria-valuetext",
  );
}

function updateStage(run) {
  if (session.tutorial) {
    updateTutorialLine(session.tutorial);
    return;
  }
  const into = Math.max(0, run.distance) - run.stage * TEMPO.stageLength;
  const share = Math.min(1, into / TEMPO.stageLength);
  $("stage-fill").style.transform = `scaleX(${share.toFixed(3)})`;
  write("stage-label", t("hud.stage", { stage: run.stage + 1 }));
  write("stage-line", String(Math.round(share * 100)), "aria-valuenow");
  write(
    "stage-line",
    t("hud.stageProgress", {
      stage: run.stage + 1,
      metres: Math.floor(into),
      length: TEMPO.stageLength,
    }),
    "aria-valuetext",
  );
}

function updateFlow(run) {
  const value = Math.floor(run.flow.value);
  const label = run.special
    ? t("hud.special", { seconds: Math.ceil(run.flow.special) })
    : t("hud.flow", { stage: flowStageLabel(run.flowStage), value });
  write("flow-label", label);
  write("flow-meter", String(value), "aria-valuenow");
  $("flow-fill").style.transform = `scaleX(${(value / FLOW.max).toFixed(3)})`;
  $("flow-meter").dataset.stage = run.special
    ? "special"
    : String(run.flowStage);
}

export function updateHud() {
  const { run } = session;
  write("score", formatScore(run.score));
  updateStage(run);
  updateFlow(run);
  // Assist runs say so next to the score (own record list, spec 10).
  const tag =
    run.tempoScale !== 1
      ? t("hud.assist")
      : session.ghostData
        ? t("hud.ghost")
        : "";
  write("ghost-label", tag);
}

export function resetHud() {
  shown.clear();
  session.levelBannerUntil = 0;
  $("level-banner").hidden = true;
}

export function showWorldArrival() {
  const world = WORLDS[view.world.index];
  const stage = session.run?.stage ?? 0;
  document.body.dataset.level = world.id;
  $("level-banner").textContent = t(isRemix(stage) ? "hud.worldRemix" : "hud.world", {
    number: stage + 1,
    name: t(`worlds.${world.id}`),
  });
  session.levelBannerUntil = session.visualTime + WORLD_LINE_SECONDS;
}

export function updateCallouts() {
  $("level-banner").hidden =
    session.state !== "playing" ||
    session.visualTime >= session.levelBannerUntil;
}
