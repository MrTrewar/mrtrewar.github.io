// In-game display (spec 10): the stage line along the top edge with its gate mark, score and
// stage at the top left, the flow bar with stage marks at the bottom left, the rider tags (key
// cue and combo ring over the figure), rising points and the world line.
import { FLOW } from "../../sim/constants.mjs";
import { el, svg } from "./build.mjs";

// Ring of the combo badge: circumference of r = 15 in a 36 × 36 box.
export const RING = Object.freeze({ radius: 15, length: 2 * Math.PI * 15 });

const flowMark = (value) =>
  el("b", { class: "flow-mark", style: `left:${value}%` });

function stageLine() {
  return el(
    "div",
    {
      id: "stage-line",
      class: "stage-line",
      "data-hud": "stage",
      role: "progressbar",
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      "aria-valuenow": 0,
      "data-i18n-attr": "aria-label:hud.stageLabel",
    },
    el("i", { id: "stage-fill" }),
    el("b", { class: "stage-gate" }),
  );
}

function scoreBlock() {
  return el(
    "div",
    { class: "score-block", "data-hud": "score" },
    el("strong", { id: "score", class: "num" }),
    el(
      "p",
      { class: "score-meta" },
      el("span", { "data-i18n": "hud.score" }),
      el("span", { id: "stage-label" }),
      el("span", { id: "ghost-label" }),
    ),
    el("p", {
      id: "level-banner",
      class: "level-banner",
      "aria-live": "polite",
      hidden: true,
    }),
    // A fulfilled mission (ui/mission-toast.mjs).
    el(
      "p",
      { id: "mission-toast", class: "mission-toast", role: "status", hidden: true },
      el("b", { "data-i18n": "missions.toastHead" }),
      el("span", { id: "mission-toast-label" }),
    ),
  );
}

function flowMeter() {
  return el(
    "div",
    {
      id: "flow-meter",
      class: "flow-meter",
      "data-hud": "flow",
      role: "meter",
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      "aria-valuenow": 0,
      "data-i18n-attr": "aria-label:hud.flowLabel",
    },
    el("span", { id: "flow-label" }),
    el(
      "span",
      { class: "flow-track" },
      el("i", { id: "flow-fill" }),
      flowMark(FLOW.flowAt),
      flowMark(FLOW.fireAt),
    ),
  );
}

function riderTags() {
  const ring = svg(
    "svg",
    { class: "combo-ring", viewBox: "0 0 36 36", "aria-hidden": "true" },
    svg("circle", { class: "ring-track", cx: 18, cy: 18, r: RING.radius }),
    svg("circle", {
      id: "combo-ring",
      cx: 18,
      cy: 18,
      r: RING.radius,
      "stroke-dasharray": RING.length,
    }),
  );
  return el(
    "div",
    {
      id: "rider-tags",
      class: "rider-tags",
      "aria-hidden": "true",
      hidden: true,
    },
    el(
      "p",
      { id: "rider-cue", class: "rider-cue", hidden: true },
      el("span", { id: "cue-key", class: "keycap" }),
      el("span", { id: "cue-text" }),
    ),
    el(
      "p",
      { id: "combo-badge", class: "combo-badge", hidden: true },
      ring,
      el("strong", { id: "combo", class: "num" }),
      el("b", { id: "pending", class: "num" }),
    ),
  );
}

export function buildHudView(parent) {
  const hud = el(
    "section",
    {
      id: "hud",
      class: "hud",
      "data-i18n-attr": "aria-label:hud.label",
      hidden: true,
    },
    stageLine(),
    scoreBlock(),
    flowMeter(),
  );
  const floats = el("div", {
    id: "float-points",
    class: "float-points",
    "aria-hidden": "true",
  });
  const hint = el(
    "p",
    {
      id: "landscape-hint",
      class: "landscape-hint",
      role: "status",
      hidden: true,
    },
    el("span", { "data-i18n": "layout.landscapeHint" }),
  );
  const probe = el("div", {
    id: "hud-band-probe",
    class: "hud-band-probe",
    "aria-hidden": "true",
  });
  parent.append(hud, riderTags(), floats, hint, probe);
}
