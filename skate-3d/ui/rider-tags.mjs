// Everything that hangs on the rider (spec 10): the key cue at the moment an action is needed and
// the combo value with its 1.0 s ring, both above the head. Placed every frame from the rider's
// screen point; never above the display band. Where the head is too close to the band, the tags
// move beside the head (behind the rider), so they never cover the course ahead.
import { $ } from "../app/dom.mjs";
import { session } from "../app/session.mjs";
import { tutorialCue } from "../meta/tutorial.mjs";
import { riderScreenPoint } from "../render/rider.mjs";
import { view } from "../render/scene.mjs";
import { COMBO } from "../sim/constants.mjs";
import { actionCue, cueWords } from "./cue.mjs";
import { keyOptions } from "./help.mjs";
import { t } from "./i18n.mjs";
import { actionKey, keyText } from "./key-names.mjs";
import { RIDER_HEAD_HEIGHT, hudBand } from "./layout.mjs";
import { liveCombo } from "./live-points.mjs";
import { RING } from "./views/hud-view.mjs";

// besideHalf: half the rider's width in game pixels (front edge above, back edge beside).
// footRoom: game pixels of the sprite below the feet (the board).
const TAGS = Object.freeze({ gap: 6, besideHalf: 26, footRoom: 4 });
const shown = { cue: null, combo: "", ring: -1, wide: 0 };

// Cue id → the action whose key is shown (the tutorial adds hop, flip and release cues).
const CUE_ACTIONS = Object.freeze({
  hop: "jump",
  "hop-push": "jump",
  "hop-brake": "jump",
  release: "flip",
});

// Touch shows the button (symbol or word), keys the first bound key of the current bindings.
function showCue(cue) {
  if (shown.cue === cue) return;
  shown.cue = cue;
  $("rider-cue").hidden = cue === null;
  if (cue === null) return;
  const options = keyOptions();
  $("cue-key").textContent = actionKey(CUE_ACTIONS[cue] ?? cue, options);
  $("cue-text").textContent = keyText(cueWords(cue, options.touch), options);
  $("rider-cue").dataset.cue = cue;
  // Full width with the words; where it does not fit behind the rider only the key shows.
  delete $("rider-tags").dataset.compact;
  shown.wide = $("rider-tags").offsetWidth;
}

const currentCue = (run) =>
  session.tutorial
    ? tutorialCue(run, session.tutorial.lesson)
    : actionCue(run);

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

// Narrow screens: the cue words drop when the tags would reach past the rider's front edge.
function fitBehind(tags, room) {
  const compact = String(shown.wide > room);
  if (tags.dataset.compact !== compact) tags.dataset.compact = compact;
  return tags.offsetWidth;
}

function place(tags) {
  const point = riderScreenPoint(RIDER_HEAD_HEIGHT);
  if (!point) return;
  const height = tags.offsetHeight;
  const top = hudBand() + TAGS.gap;
  const beside = point.y - height < top;
  const toCss = view.grid.scale / (window.devicePixelRatio || 1);
  // Above the head the tags end at the rider's front edge and reach backwards (spec 10: nothing
  // covers the course ahead); beside the head they sit behind him.
  const half = TAGS.besideHalf * toCss;
  const behind = beside ? point.x - half : point.x + half;
  const width = fitBehind(tags, behind - TAGS.gap);
  const anchor = beside ? point.x - half - width : point.x + half - width;
  const left = Math.min(Math.max(TAGS.gap, anchor), innerWidth - width - TAGS.gap);
  // Phase 5 part 2: with no room to the left (rider near the left edge of a narrow screen, high
  // on a rail) the clamped tags would slide over him or the course ahead; they go under his feet.
  const squeezed = anchor < TAGS.gap;
  const feet = riderScreenPoint(0).y + TAGS.footRoom * toCss;
  const bottom = squeezed
    ? Math.min(innerHeight - TAGS.gap, feet + TAGS.gap + height)
    : beside
      ? Math.max(top + height, point.y + height)
      : point.y;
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
  showCue(state === "playing" ? currentCue(run) : null);
  showCombo(run);
  if ($("rider-cue").hidden && $("combo-badge").hidden) return;
  place(tags);
}
