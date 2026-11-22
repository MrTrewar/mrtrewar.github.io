// Run events → what rises next to the rider and the sounds (spec 10): trick names with points and
// landing quality, grinds, banked combos, stage goals and SPECIAL. One announcement per event,
// at the figure only (the old line at the top right doubled these).
import { audio, session } from "../app/session.mjs";
import { noteComboEvent } from "./best-combo.mjs";
import { floatText } from "./float-points.mjs";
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
  if (landing.quality !== "clean") audio.hit(LANDING_SOUNDS[landing.quality]);
  if (!landing.tricks.length) return;
  const quality = landingLabel(landing.quality);
  const sub =
    landing.quality === "bail"
      ? quality
      : t("callouts.quality", { quality, points: Math.round(landing.points) });
  floatText(tricksLabel(landing.tricks), landing.quality, sub);
}

export function onRunEvent(event) {
  noteComboEvent(event);
  if (event.type === "jump") audio.hit("jump");
  if (event.type === "land") onLanding(event);
  if (event.type === "grind") {
    const grind = grindLabel(event.grind);
    floatText(event.upper ? t("tricks.upperGrind", { grind }) : grind, "grind");
    audio.hit("grind");
  }
  if (event.type === "bank") {
    floatText(t("callouts.banked", { points: event.points }), "bank");
    audio.hit("bank");
  }
  if (event.type === "stage") {
    floatText(
      t("callouts.stage", { stage: event.stage, points: event.points }),
      "bank",
    );
    audio.hit("bank");
  }
  if (event.type === "special" && event.active) {
    floatText(t("tricks.special"), "perfect");
    audio.hit("perfect");
  }
}
