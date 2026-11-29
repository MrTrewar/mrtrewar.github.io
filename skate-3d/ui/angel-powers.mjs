// The active power-ups under the angel's score (phase 6 round 2, user 2026-11-28): one chip per
// kind with its sign (the outline of the pickup, never only a colour), its name and its level or
// the seconds left. Only running kinds show. Built once, texts from i18n/, the DOM is only
// touched when a value changes.
import { POWER } from "../angel/constants.mjs";
import { t } from "./i18n.mjs";

const SVG = "http://www.w3.org/2000/svg";
// Signs on a 16 × 16 grid, drawn as strokes in the colour of the kind.
const SIGNS = Object.freeze({
  rate: "M3 8l5-5 5 5M3 14l5-5 5 5",
  spread: "M8 14V2M8 14L2 4M8 14l6-10",
  shield: "M3 2h10v6l-5 6-5-6zM8 5l2 2.2-2 2.2-2-2.2z",
  wing: "M8 6.4a1.8 1.8 0 100 3.6 1.8 1.8 0 000-3.6M6 8L1 5l1 5zM10 8l5-3-1 5zM6 3.5h4",
  pierce: "M8 15V3M4 7l4-5 4 5M2 11h12",
  homing: "M8 3.5a4.5 4.5 0 100 9 4.5 4.5 0 000-9M8 1v4M8 11v4M1 8h4M11 8h4",
  slow: "M3 2h10M3 14h10M4 2l4 6-4 6M12 2L8 8l4 6",
  double: "M8 1.5l5.6 3.2v6.6L8 14.5l-5.6-3.2V4.7zM5.6 6l3 4M8.6 6l-3 4",
});
const KINDS = Object.freeze(Object.keys(SIGNS));
const LEVELS = Object.freeze({ rate: 3, spread: 3, shield: POWER.shieldMax });
const chips = new Map();

function sign(kind) {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", "0 0 16 16");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(SVG, "path");
  path.setAttribute("d", SIGNS[kind]);
  svg.append(path);
  return svg;
}

function span(className, text = "") {
  const node = document.createElement("span");
  node.className = className;
  node.textContent = text;
  return node;
}

// parent: the angel's score block.
export function buildAngelPowers(parent) {
  const list = document.createElement("ul");
  list.id = "angel-powers";
  list.className = "angel-powers";
  list.setAttribute("aria-label", t("angel.powersLabel"));
  list.hidden = true;
  for (const kind of KINDS) {
    const item = document.createElement("li");
    item.className = "angel-chip";
    item.dataset.kind = kind;
    item.hidden = true;
    const value = span("angel-chip-value");
    item.append(
      sign(kind),
      span("angel-chip-name", t(`angel.chips.${kind}`)),
      value,
    );
    list.append(item);
    chips.set(kind, { item, value, text: "" });
  }
  parent.append(list);
}

// What a chip shows, "" while the kind is not running.
export function chipText(kind, power) {
  if (kind in LEVELS) {
    if (power[kind] <= 0) return "";
    return t("angel.chipLevel", { level: power[kind], most: LEVELS[kind] });
  }
  if (kind === "wing") {
    if (power.wings <= 0) return "";
    return t("angel.chipWing", {
      level: power.wings,
      seconds: Math.ceil(power.wingsLeft),
    });
  }
  if (power[kind] <= 0) return "";
  return t("angel.chipSeconds", { seconds: Math.ceil(power[kind]) });
}

export function updateAngelPowers(power) {
  let shown = 0;
  for (const [kind, chip] of chips) {
    const text = chipText(kind, power);
    if (text) shown++;
    if (text === chip.text) continue;
    chip.text = text;
    chip.item.hidden = !text;
    chip.value.textContent = text;
  }
  const list = chips.get(KINDS[0])?.item.parentElement;
  if (list) list.hidden = shown === 0;
}

// A new section starts with no chip showing.
export function resetAngelPowers() {
  for (const chip of chips.values()) {
    chip.text = "";
    chip.item.hidden = true;
    chip.value.textContent = "";
  }
}
