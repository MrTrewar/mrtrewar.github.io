// In-game display: score panel, run strip, callouts, coach line and world banner.
import { $, isMobile } from "../app/dom.mjs";
import { formatScore, session } from "../app/session.mjs";
import { view } from "../render/scene.mjs";
import { BIOMES, PHYSICS } from "../simulation.mjs";
import { t } from "./i18n.mjs";

export function announce(text) {
  $("trick").textContent = text;
  $("trick").classList.add("visible");
  session.trickUntil = session.visualTime + 1.1;
}

function comboLabel(run) {
  if (!run.pending) return t("hud.comboNext");
  return run.rail ? t("hud.comboGrind") : t("hud.comboRolling");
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
  $("combo").textContent = t("hud.multiplier", { value: run.multiplier });
  $("pending").textContent = t("hud.pending", {
    value: Math.floor(run.pending),
  });
  $("combo-label").textContent = comboLabel(run);
  $("combo-fill").style.transform =
    "scaleX(" + Math.min(1, run.bankProgress / PHYSICS.bankTime) + ")";
  $("biome").textContent = t("hud.biome", {
    number: view.world.index + 1,
    name: BIOMES[view.world.index].name,
  });
  updateLevelProgress(run);
  $("run-challenge").textContent = t("hud.challenges", {
    rails: run.stats.rails,
    perfect: run.stats.perfect,
    risky: run.stats.risky,
  });
}

// Picks the one hint that matters right now; hidden once the rider is settled.
export function updateCoach() {
  const { run } = session;
  const surface = run.entities.find((entity) => entity.id === run.support);
  const riderAt = run.distance + run.x;
  const approachSpeed = Math.max(1, run.speed + run.vx);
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
  const precision = approach && next?.motif === "precision";
  const distance = approach && next?.motif === "rail";
  const fork = run.entities.find(
    (entity) =>
      entity.route === "wild" &&
      entity.at - entity.length / 2 > riderAt &&
      entity.at - entity.length / 2 - riderAt < approachSpeed * 2.2,
  );
  const airborne = run.didJump && run.vy < 0;
  $("coach").hidden =
    session.state !== "playing" ||
    (!nearEdge &&
      !precision &&
      !distance &&
      !fork &&
      !airborne &&
      run.time > 7);
  $("coach").textContent = precision
    ? t(isMobile ? "coach.precisionTouch" : "coach.precisionKeys")
    : distance
      ? t("coach.distance")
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
