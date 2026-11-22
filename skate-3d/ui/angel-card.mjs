// The angel line on the result card (spec 16.7): skate and angel points apart, kills, flight
// time and best chain, or that the section was skipped. Without angel mode the line stays hidden.
import { $ } from "../app/dom.mjs";
import { t } from "./i18n.mjs";

function line() {
  if ($("angel-result")) return $("angel-result");
  const element = document.createElement("p");
  element.id = "angel-result";
  element.className = "angel-result";
  element.setAttribute("role", "status");
  document.querySelector("#end .results").after(element);
  return element;
}

export function renderAngelResult(result) {
  const element = line();
  element.hidden = result.skate === undefined;
  if (element.hidden) return;
  if (result.skipped) {
    element.textContent = t("angel.resultSkipped", { skate: result.skate });
    return;
  }
  const summary = t("angel.resultFlown", {
    skate: result.skate,
    angel: result.angel,
    kills: result.kills,
    seconds: Math.floor(result.flightTime),
    chain: result.bestChain,
  });
  const cause = result.cause ? ` ${t(`angel.causes.${result.cause}`)}` : "";
  element.textContent = `${summary}.${cause}`;
}
