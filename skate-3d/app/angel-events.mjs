// What the angel section's events look and sound like (round 2 of 2026-11-23): bursts on kills
// and hits, a callout and a tone on a power-up, a broken shield and the arrival of a big enemy.
import { POWER } from "../angel/constants.mjs";
import { angelView } from "../render/angel-scene.mjs";
import { showAngelCallout } from "../ui/angel-hud.mjs";
import { t } from "../ui/i18n.mjs";
import { audio, session } from "./session.mjs";

function powerCallout(event) {
  if (event.kind === "shield") return t("angel.callouts.shield");
  if (event.full) return t("angel.callouts.full", { points: POWER.bonus });
  return t(`angel.callouts.${event.kind}`, { level: event.level });
}

export function onAngelEvent(event) {
  const { actors } = angelView;
  if (event.type === "kill") {
    actors.burst(event.kind, event.x, event.y, 16, 8);
    audio.hit("aftershock");
  } else if (event.type === "hit")
    actors.burst(event.kind, event.x, event.y, 3, 4);
  else if (event.type === "power") {
    actors.burst("power", event.x, event.y, 12, 6);
    showAngelCallout(powerCallout(event), session.visualTime);
    audio.hit("bank");
  } else if (event.type === "shield") {
    actors.burst("power", event.x, event.y, 24, 9);
    showAngelCallout(t("angel.callouts.shieldLost"), session.visualTime);
    audio.hit("aftershock");
  } else if (event.type === "big") {
    showAngelCallout(t(`angel.callouts.${event.kind}`), session.visualTime);
    audio.hit("land");
  } else if (event.type === "over") {
    actors.burst("angel", event.x, event.y, 40, 10);
    audio.hit("crash");
  }
}
