// Run events → juice (spec 3.4, 6.4): landing dust, hit-stop and a camera kick on PERFECT.
// Text rising next to the rider and sound live in ui/run-callouts.mjs (one announcement each).
import { view } from "../render/scene.mjs";
import { hitStopSeconds } from "./hit-stop.mjs";
import { session } from "./session.mjs";
import { settings } from "./settings.mjs";

const PERFECT_KICK = 0.09;

function onLand(event) {
  const { landing } = event;
  const perfect = landing?.quality === "perfect";
  if (event.surface !== "rail") view.effects.landing(session.run.y, perfect);
  if (!landing || landing.quality === "bail" || landing.points <= 0) return;
  if (!perfect) return;
  session.hitStop = hitStopSeconds(landing.points, settings.reducedMotion);
  if (!settings.reducedMotion)
    session.kick = Math.max(session.kick, PERFECT_KICK);
}

export function onJuiceEvent(event) {
  if (event.type === "land") onLand(event);
}
