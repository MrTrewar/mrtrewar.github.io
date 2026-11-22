// In-game display: score panel, run strip, callouts, coach line and world banner.
import { $, isMobile } from "../app/dom.mjs";
import { formatScore, session } from "../app/session.mjs";
import { view } from "../render/scene.mjs";
import { LEVELS as BIOMES } from "../levels.mjs";
import { COMBO } from "../sim/constants.mjs";
import { livePending } from "./live-points.mjs";
import { flowStageLabel } from "./trick-label.mjs";
import { t } from "./i18n.mjs";

export function announce(text) {
  $("trick").textContent = text;
  $("trick").classList.add("visible");
  session.trickUntil = session.visualTime + 1.1;
}

function comboLabel(run) {
  if (!run.pending) return t("hud.comboNext");
  if (run.rail !== null) return t("hud.comboGrind");
  return run.combo.ring === null ? t("hud.comboOpen") : t("hud.comboRolling");
}

// Share of the 1.0 s ring that has run out (0 while the combo is held open).
const ringShare = (run) =>
  run.combo.ring === null ? 0 : 1 - run.combo.ring / COMBO.ringSeconds;

function flowText(run) {
  if (run.special)
    return t("hud.special", { seconds: Math.ceil(run.flow.special) });
  return t("hud.flow", {
    value: Math.floor(run.flow.value),
    stage: flowStageLabel(run.flowStage),
  });
}

function updateLevelProgress(run) {
  const status = view.world.transition.status(run.score);
  const phase = status.phase;
  $("level-progress").hidden =
    session.state === "crashing" || session.state === "over";
  $("level-progress").dataset.phase = phase;
  $("next-level").textContent = status.next || t("hud.allWorlds");
  $("level-countdown").textContent =
    phase === "endless"
      ? t("hud.countdownMax")
      : phase === "countdown"
        ? status.seconds
        : status.remaining.toLocaleString("de-DE");
  $("level-countdown-unit").textContent =
    phase === "endless"
      ? t("hud.unitEndless")
      : phase === "countdown"
        ? t("hud.unitSeconds")
        : t("hud.unitPoints");
  $("level-fill").style.transform = "scaleX(" + status.progress + ")";
  $("level-track").setAttribute(
    "aria-valuenow",
    String(Math.round(status.progress * 100)),
  );
  const progressText = !status.next
    ? t("hud.progressDone")
    : phase === "countdown"
      ? t("hud.progressSeconds", { seconds: status.seconds, next: status.next })
      : t("hud.progressPoints", {
          remaining: status.remaining,
          next: status.next,
        });
  $("level-track").setAttribute("aria-valuetext", progressText);
}

export function updateHud() {
  const { run } = session;
  $("score").textContent = formatScore(run.score);
  $("distance").textContent = Math.floor(run.distance);
  $("speed").textContent = Math.round(run.speed * 3.6);
  $("combo").textContent = t("hud.multiplier", { value: run.combo.links });
  // Live: what a clean landing would bank now, so a running trick no longer shows "+0".
  $("pending").textContent = t("hud.pending", {
    value: Math.floor(livePending(run)),
  });
  $("combo-label").textContent = comboLabel(run);
  $("combo-fill").style.transform = "scaleX(" + ringShare(run) + ")";
  $("biome").textContent = t("hud.biome", {
    number: view.world.index + 1,
    name: BIOMES[view.world.index].name,
    stage: run.stage + 1,
  });
  updateLevelProgress(run);
  $("run-challenge").textContent = t("hud.challenges", {
    flow: flowText(run),
    rails: run.stats.rails,
    perfect: run.stats.perfect,
    specials: run.stats.specials,
  });
}

// Picks the one hint that matters right now; hidden once the rider is settled.
export function updateCoach() {
  const { run } = session;
  const surface = run.entities.find((entity) => entity.id === run.support);
  const riderAt = run.distance;
  const approachSpeed = Math.max(1, run.speed);
  const surfaceEnd = surface && surface.at + surface.length / 2;
  const nearEdge = surface && surfaceEnd - riderAt < approachSpeed * 0.32;
  const next =
    surface &&
    run.entities
      .filter(
        (entity) =>
          !entity.optional &&
          entity.at - entity.length / 2 >= surfaceEnd - 0.01,
      )
      .sort((a, b) => a.at - b.at)[0];
  const approach = surface && surfaceEnd - riderAt < approachSpeed * 1.3;
  // Since gate C: push gaps and brake stones are named before the take-off.
  const push = approach && next?.demand === "push";
  const brake =
    approach && (next?.demand === "brake" || next?.motif === "stone");
  const precision = approach && next?.motif === "precision";
  const fork = run.entities.find(
    (entity) =>
      entity.route === "wild" &&
      entity.at - entity.length / 2 > riderAt &&
      entity.at - entity.length / 2 - riderAt < approachSpeed * 2.2,
  );
  const railEnd = run.grind?.ending;
  const airborne = run.didJump && run.vy < 0;
  $("coach").hidden =
    session.state !== "playing" ||
    (!nearEdge &&
      !push &&
      !brake &&
      !precision &&
      !fork &&
      !railEnd &&
      !airborne &&
      run.time > 7);
  $("coach").textContent = railEnd
    ? t("coach.railEnd")
    : push
      ? t(isMobile ? "coach.pushTouch" : "coach.pushKeys")
      : brake
        ? t(isMobile ? "coach.brakeTouch" : "coach.brakeKeys")
        : precision
          ? t("coach.precision")
          : airborne
          ? t(isMobile ? "coach.airTouch" : "coach.airKeys")
          : nearEdge
            ? t("coach.edge")
            : fork
              ? t("coach.fork")
              : t(isMobile ? "coach.defaultTouch" : "coach.defaultKeys");
}

export function showWorldArrival() {
  const level = BIOMES[view.world.index];
  document.body.dataset.level = level.id;
  $("level-kicker").textContent = t("hud.levelKicker", {
    number: view.world.index + 1,
    threshold: level.threshold.toLocaleString("de-DE"),
  });
  $("level-name").textContent = level.name;
  session.levelBannerUntil = session.visualTime + 2.4;
}

export function updateCallouts() {
  $("level-banner").hidden =
    session.state !== "playing" ||
    session.visualTime >= session.levelBannerUntil;
}

export function fadeCallouts() {
  if (session.visualTime > session.trickUntil)
    $("trick").classList.remove("visible");
  if (session.run.landingTime > 0.85 || session.state !== "playing")
    $("quality").textContent = "";
}
