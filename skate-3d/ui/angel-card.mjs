// Skate and angel apart on the result card (spec 16.7): the skate points, the angel points with
// kills, flight time and best chain (or "übersprungen"). Without the angel section (?angel=off)
// the skate points are the score and the angel cell stays empty.
import { $ } from "../app/dom.mjs";
import { t } from "./i18n.mjs";

export function renderAngelResult(result) {
  const withAngel = result.skate !== undefined;
  $("final-skate").textContent = String(
    withAngel ? result.skate : result.score,
  );
  $("final-angel").parentElement.hidden = !withAngel;
  $("final-angel-detail").hidden = !withAngel;
  if (!withAngel) return;
  if (result.skipped) {
    $("final-angel").textContent = t("result.angelSkipped");
    $("final-angel-detail").textContent = "";
    return;
  }
  $("final-angel").textContent = String(result.angel);
  const detail = t("result.angelDetail", {
    kills: result.kills,
    seconds: Math.floor(result.flightTime),
    chain: result.bestChain,
  });
  const key =
    result.cause === "shot" && result.shotKind
      ? `angel.shots.${result.shotKind}`
      : `angel.causes.${result.cause}`;
  const cause = result.cause ? ` ${t(key)}` : "";
  $("final-angel-detail").textContent = `${detail}.${cause}`;
}
