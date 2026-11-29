// Screen text of the angel section (spec 16.1, 16.6): the skip hint during the transition, the
// title as the picture turns vertical, the score block top left like the skate display (angel
// points big, skate points and flight height small, the running power-ups below: angel-powers.mjs)
// and the chain over the angel. The elements are built once and reused; every text comes from i18n/.
import { $, isMobile } from "../app/dom.mjs";
import { buildAngelPowers, resetAngelPowers, updateAngelPowers } from "./angel-powers.mjs";
import { t } from "./i18n.mjs";

const IDS = Object.freeze([
  "angel-skip",
  "angel-title",
  "angel-hud",
  "angel-chain",
  "angel-callout",
]);
// A callout (power-up, big enemy) stays this long.
const CALLOUT_TIME = 1.3;
const callout = { until: 0 };

function element(tag, id, className, parent = document.body) {
  const node = document.createElement(tag);
  node.id = id;
  node.className = className;
  node.hidden = true;
  parent.append(node);
  return node;
}

export function buildAngelHud() {
  if ($("angel-hud")) return;
  const skip = element("div", "angel-skip", "angel-skip");
  skip.setAttribute("role", "button");
  skip.setAttribute("aria-label", t("angel.hintLabel"));
  element("p", "angel-skip-text", "angel-skip-text", skip).hidden = false;
  const title = element("div", "angel-title", "angel-title");
  element("strong", "angel-title-main", "", title).hidden = false;
  element("span", "angel-title-sub", "", title).hidden = false;
  // Same block as the skate score (style/hud.css .score-block): big angel number, small meta.
  const hud = element("div", "angel-hud", "angel-hud score-block");
  element("strong", "angel-score", "num", hud).hidden = false;
  const meta = element("p", "angel-meta", "score-meta", hud);
  meta.hidden = false;
  for (const id of ["angel-label", "angel-skate", "angel-height"]) element("span", id, "", meta).hidden = false;
  buildAngelPowers(hud);
  element("span", "angel-chain", "angel-chain");
  const shout = element("p", "angel-callout", "angel-callout");
  shout.setAttribute("role", "status");
}

// text: already translated; now: the visual clock in seconds.
export function showAngelCallout(text, now) {
  $("angel-callout").textContent = text;
  $("angel-callout").hidden = false;
  callout.until = now + CALLOUT_TIME;
}

export function showSkipHint(visible) {
  $("angel-skip-text").textContent = t(isMobile ? "angel.hintTouch" : "angel.hintKeys");
  $("angel-skip").hidden = !visible;
}

export function showAngelTitle(visible) {
  $("angel-title-main").textContent = t("angel.title");
  $("angel-title-sub").textContent = t(isMobile ? "angel.subtitleTouch" : "angel.subtitleKeys");
  $("angel-title").hidden = !visible;
}

// skate: booked skate points; run: the AngelRun; point: CSS position over the angel's head.
export function updateAngelHud(skate, run, point, now = 0) {
  if (now >= callout.until) $("angel-callout").hidden = true;
  updateAngelPowers(run.power);
  $("angel-hud").hidden = false;
  $("angel-label").textContent = t("angel.angel");
  $("angel-skate").textContent = `${t("angel.skate")} ${skate}`;
  $("angel-score").textContent = String(run.score);
  $("angel-height").textContent = `${t("angel.height")} ${t("angel.heightValue", { height: Math.floor(run.altitude) })}`;
  const chain = $("angel-chain");
  chain.hidden = run.multiplier < 2 || !point;
  if (chain.hidden) return;
  chain.textContent = t("angel.chain", { factor: run.multiplier });
  chain.style.transform = `translate(${Math.round(point.x)}px, ${Math.round(point.y)}px) translate(-50%, -100%)`;
}

export function hideAngelHud() {
  for (const id of IDS) if ($(id)) $(id).hidden = true;
  resetAngelPowers();
}
