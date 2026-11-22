// Run events → callouts and sounds: trick names with points, landing quality, grinds, banks
// and SPECIAL. The new display at the rider comes in phase 4; this keeps the values visible.
import { $ } from "../app/dom.mjs";
import { audio, session } from "../app/session.mjs";
import { announce } from "./hud.mjs";
import { t } from "./i18n.mjs";
import { grindLabel, landingLabel, tricksLabel } from "./trick-label.mjs";

const LANDING_SOUNDS = Object.freeze({
  perfect: "perfect",
  clean: "land",
  sketchy: "land",
  bail: "crash",
});

function onLanding(event) {
  const { landing } = event;
  if (event.surface !== "rail") {
    session.kick = 0.055;
    audio.hit("land");
  }
  if (!landing) return;
  $("quality").textContent = landingLabel(landing.quality);
  $("quality").dataset.quality = landing.quality;
  if (landing.quality !== "clean") audio.hit(LANDING_SOUNDS[landing.quality]);
  if (!landing.tricks.length) return;
  const label = tricksLabel(landing.tricks);
  announce(
    landing.quality === "bail"
      ? label
      : t("callouts.score", { label, points: Math.round(landing.points) }),
  );
}

export function onRunEvent(event) {
  if (event.type === "jump") {
    $("quality").textContent = "";
    audio.hit("jump");
  }
  if (event.type === "land") onLanding(event);
  if (event.type === "grind") {
    const grind = grindLabel(event.grind);
    announce(event.upper ? t("tricks.upperGrind", { grind }) : grind);
    audio.hit("grind");
  }
  if (event.type === "bank") {
    announce(t("callouts.banked", { points: event.points }));
    audio.hit("bank");
  }
  if (event.type === "stage") {
    announce(t("callouts.stage", { stage: event.stage, points: event.points }));
    audio.hit("bank");
  }
  if (event.type === "special" && event.active) {
    announce(t("tricks.special"));
    audio.hit("perfect");
  }
}
