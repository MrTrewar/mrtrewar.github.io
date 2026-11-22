// Turns the trick names of sim/trick-names.mjs into display text (i18n/tricks.de.mjs).
import { t } from "./i18n.mjs";

function spinText(params) {
  return t("tricks.spin", {
    side: t(`tricks.sides.${params.side}`),
    degrees: params.degrees,
  });
}

export function trickLabel({ key, params = {} }) {
  if (key === "spin") return spinText(params);
  if (key === "spinFlip")
    return t("tricks.spinFlip", {
      side: t(`tricks.sides.${params.side}`),
      degrees: params.degrees,
      trick: t(`tricks.names.${params.trick}`),
    });
  if (key === "grabSpin")
    return t("tricks.grabSpin", {
      grab: t(`tricks.grabsShort.${params.grab}`),
      degrees: params.degrees,
    });
  return t(`tricks.names.${key}`);
}

export const tricksLabel = (tricks) =>
  tricks.map(trickLabel).join(t("tricks.join"));

export const grindLabel = (type) => t(`tricks.grinds.${type}`);
export const landingLabel = (quality) => t(`tricks.landings.${quality}`);
export const flowStageLabel = (stage) => t(`tricks.flowStages.${stage}`);
