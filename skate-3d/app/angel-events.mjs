// What the angel section's events look like (round 2 of 2026-11-23, power-ups of 2026-11-28):
// bursts on kills and hits, a callout on a power-up, the ring of a shock wave, a hit on the
// shield and the arrival of a big enemy. Sounds: app/sound-events.mjs.
import { POWER } from "../angel/constants.mjs";
import { angelView } from "../render/angel-scene.mjs";
import { showAngelCallout } from "../ui/angel-hud.mjs";
import { t } from "../ui/i18n.mjs";
import { session } from "./session.mjs";
import { soundOfAngelEvent } from "./sound-events.mjs";

// At the top level a pickup brings points instead; every other one names its level or duration.
function powerCallout(event) {
  if (event.full) return t("angel.callouts.full", { points: POWER.bonus });
  return t(`angel.callouts.${event.kind}`, {
    level: event.level,
    seconds: event.seconds,
  });
}

const shieldCallout = (event) =>
  event.left > 0
    ? t("angel.callouts.shieldLeft", { left: event.left })
    : t("angel.callouts.shieldLost");

export function onAngelEvent(event) {
  soundOfAngelEvent(event);
  const { actors } = angelView;
  const say = (text) => showAngelCallout(text, session.visualTime);
  if (event.type === "kill") {
    actors.burst(event.kind, event.x, event.y, 16, 8);
  } else if (event.type === "hit")
    actors.burst(event.kind, event.x, event.y, 3, 4);
  else if (event.type === "power") {
    actors.burst("power", event.x, event.y, 12, 6);
    say(powerCallout(event));
  } else if (event.type === "shock") {
    actors.shock(event.x, event.y);
  } else if (event.type === "shield") {
    actors.burst("power", event.x, event.y, 24, 9);
    say(shieldCallout(event));
  } else if (event.type === "big") {
    say(t(`angel.callouts.${event.kind}`));
  } else if (event.type === "over") {
    actors.burst("angel", event.x, event.y, 40, 10);
  }
}
