// Run events → juice (spec 3.4, 6.4): landing dust, hit-stop and a camera kick on PERFECT,
// points rising next to the rider. Text and sound stay in ui/run-callouts.mjs.
import { view } from "../render/scene.mjs";
import { floatText } from "../ui/float-points.mjs";
import { t } from "../ui/i18n.mjs";
import { hitStopSeconds } from "./hit-stop.mjs";
import { session } from "./session.mjs";
import { settings } from "./settings.mjs";

const PERFECT_KICK = 0.09;

function onLand(event) {
  const { landing } = event;
  const perfect = landing?.quality === "perfect";
  if (event.surface !== "rail") view.effects.landing(session.run.y, perfect);
  if (!landing || landing.quality === "bail" || landing.points <= 0) return;
  const points = Math.round(landing.points);
  floatText(
    t(perfect ? "callouts.floatPerfect" : "callouts.float", { points }),
    landing.quality,
  );
  if (!perfect) return;
  session.hitStop = hitStopSeconds(landing.points, settings.reducedMotion);
  if (!settings.reducedMotion)
    session.kick = Math.max(session.kick, PERFECT_KICK);
}

export function onJuiceEvent(event) {
  if (event.type === "land") onLand(event);
  if (event.type === "bank")
    floatText(t("callouts.floatBank", { points: event.points }), "bank");
}
