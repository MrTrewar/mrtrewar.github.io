// Everything that hangs on the rider (spec 10): the key cue at the moment an action is needed and
// the combo value with its 1.0 s ring, both above the head. Placed every frame from the rider's
// screen point; never above the display band. Where the head is too close to the band, the tags
// move beside the head (behind the rider), so they never cover the course ahead.
import { $, isMobile } from "../app/dom.mjs";
import { session } from "../app/session.mjs";
import { actionEntry } from "../input/actions.mjs";
import { actionKeyLabel } from "../input/bindings.mjs";
import { riderScreenPoint } from "../render/rider.mjs";
import { view } from "../render/scene.mjs";
import { COMBO } from "../sim/constants.mjs";
import { actionCue } from "./cue.mjs";
import { t } from "./i18n.mjs";
import { RIDER_HEAD_HEIGHT, hudBand } from "./layout.mjs";
import { liveCombo } from "./live-points.mjs";
import { RING } from "./views/hud-view.mjs";

// besideHalf: half the rider's width in game pixels (front edge above, back edge beside).
const TAGS = Object.freeze({ gap: 6, besideHalf: 26 });
const shown = { cue: null, combo: "", ring: -1 };

// Touch shows the button symbol (or its word for the jump), keys the first bound key.
function cueKey(action) {
  if (!isMobile) return actionKeyLabel(action);
  return action === "jump" ? t("touch.jump") : actionEntry(action).symbol;
}

function showCue(action) {
  if (shown.cue === action) return;
  shown.cue = action;
  $("rider-cue").hidden = action === null;
  if (action === null) return;
  $("cue-key").textContent = cueKey(action);
  $("cue-text").textContent = t(`cues.${action}`);
  $("rider-cue").dataset.cue = action;
}

// Share of the ring still to run: full while the combo is held open by a trick or grind.
const ringLeft = (run) =>
  run.combo.ring === null ? 1 : run.combo.ring / COMBO.ringSeconds;

function showCombo(run) {
  const live = liveCombo(run);
  const visible = live.value > 0;
  $("combo-badge").hidden = !visible;
  if (!visible) return;
  const text = `${live.links}|${Math.floor(live.value)}`;
  if (shown.combo !== text) {
    shown.combo = text;
    $("combo").textContent = t("hud.multiplier", { value: live.links });
    $("pending").textContent = t("hud.pending", {
      value: Math.floor(live.value),
    });
  }
  $("combo-badge").classList.toggle("open", run.combo.ring === null);
  const left = Math.round(ringLeft(run) * 100) / 100;
  if (shown.ring === left) return;
  shown.ring = left;
  $("combo-ring").style.strokeDashoffset = String(RING.length * (1 - left));
}

function place(tags) {
  const point = riderScreenPoint(RIDER_HEAD_HEIGHT);
  if (!point) return;
  const { offsetWidth: width, offsetHeight: height } = tags;
  const top = hudBand() + TAGS.gap;
  const beside = point.y - height < top;
  const toCss = view.grid.scale / (window.devicePixelRatio || 1);
  // Above the head the tags end at the rider's front edge and reach backwards (spec 10: nothing
  // covers the course ahead); beside the head they sit behind him.
  const half = TAGS.besideHalf * toCss;
  const anchor = beside ? point.x - half - width : point.x + half - width;
  const left = Math.min(Math.max(TAGS.gap, anchor), innerWidth - width - TAGS.gap);
  const bottom = beside ? Math.max(top + height, point.y + height) : point.y;
  tags.dataset.beside = String(beside);
  tags.style.transform = `translate(${Math.round(left)}px, ${Math.round(bottom - height)}px)`;
}

export function resetRiderTags() {
  shown.cue = null;
  shown.combo = "";
  shown.ring = -1;
  $("rider-cue").hidden = true;
  $("combo-badge").hidden = true;
}

export function updateRiderTags() {
  const { run, state } = session;
  const tags = $("rider-tags");
  const active = run && (state === "playing" || state === "paused");
  tags.hidden = !active;
  if (!active) return;
  showCue(state === "playing" ? actionCue(run) : null);
  showCombo(run);
  if ($("rider-cue").hidden && $("combo-badge").hidden) return;
  place(tags);
}
