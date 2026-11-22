// Trick names and points rising next to the rider (spec 10): a few reused elements, placed behind
// the figure (to its left, right-aligned to its back) so they never cover the course ahead; when
// the rider stands too close to the left edge they rise above the head and the rider tags,
// ending at his front edge. They rise and fade
// on the game clock (pause holds them, captures stay exact) and stop below the display band.
import { $ } from "../app/dom.mjs";
import { session } from "../app/session.mjs";
import { riderScreenPoint } from "../render/rider.mjs";
import { view } from "../render/scene.mjs";
import { RIDER_HEAD_HEIGHT, RIDER_TAG_ROOM, hudBand } from "./layout.mjs";

export const FLOAT = Object.freeze({
  life: 1.1,
  fadeFrom: 0.7,
  risePerSecond: 44,
  headHeight: 3.2,
  riderHalf: 26,
  gap: 8,
  edge: 8,
  slots: 3,
});

const slots = [];

function freeSlot() {
  if (slots.length < FLOAT.slots) {
    const element = document.createElement("span");
    element.hidden = true;
    element.append(
      document.createElement("b"),
      document.createElement("small"),
    );
    $("float-points").append(element);
    const slot = { element, born: -Infinity, behind: true, y: 0 };
    slots.push(slot);
    return slot;
  }
  return slots.reduce((oldest, slot) =>
    slot.born < oldest.born ? slot : oldest,
  );
}

const age = (slot) => session.visualTime - slot.born;

// Right end of a text: behind the rider's back, or above the head ending at his front edge
// (like the rider tags). Follows the rider sideways while the text rises.
function edgeX(riderX, behind) {
  const half = FLOAT.riderHalf * (view.grid.scale / (window.devicePixelRatio || 1));
  return behind ? riderX - half - FLOAT.gap : riderX + half;
}

// text: trick name or event; kind: landing quality, "grind" or "bank"; sub: quality and points.
export function floatText(text, kind, sub = "") {
  const point = riderScreenPoint(FLOAT.headHeight);
  if (!point) return;
  const slot = freeSlot();
  const [main, small] = slot.element.children;
  main.textContent = text;
  small.textContent = sub;
  small.hidden = !sub;
  slot.element.dataset.kind = kind;
  slot.element.hidden = false;
  slot.element.style.opacity = "1";
  const fitsBehind =
    edgeX(point.x, true) - slot.element.offsetWidth >= FLOAT.edge;
  // A text that is still young pushes the new one up, so two landings do not overlap.
  const young = slots.filter(
    (other) => other !== slot && age(other) < FLOAT.fadeFrom,
  );
  const stack = young.reduce(
    (sum, other) => sum + other.element.offsetHeight,
    0,
  );
  Object.assign(slot, {
    born: session.visualTime,
    behind: fitsBehind,
    // Above the head the rider tags come first, the text rises above them.
    y: fitsBehind
      ? point.y - stack
      : riderScreenPoint(RIDER_HEAD_HEIGHT).y - stack - FLOAT.gap - RIDER_TAG_ROOM,
  });
}

export function clearFloats() {
  for (const slot of slots) {
    slot.born = -Infinity;
    slot.element.hidden = true;
  }
}

export function updateFloats() {
  const showing = ["playing", "paused"].includes(session.state);
  // Oldest first: texts held at the band stack downwards instead of on top of each other.
  const ordered = [...slots].sort((a, b) => a.born - b.born);
  let floor = hudBand() + FLOAT.gap;
  const riderX = riderScreenPoint(FLOAT.headHeight)?.x;
  for (const slot of ordered) {
    const seconds = age(slot);
    slot.element.hidden = !showing || seconds >= FLOAT.life;
    if (slot.element.hidden) continue;
    const fade = Math.max(0, seconds - FLOAT.fadeFrom);
    slot.element.style.opacity = String(
      1 - fade / (FLOAT.life - FLOAT.fadeFrom),
    );
    const { offsetWidth: width, offsetHeight: height } = slot.element;
    const y = Math.max(floor + height, slot.y - seconds * FLOAT.risePerSecond);
    floor = y + FLOAT.gap / 2;
    const anchor = edgeX(riderX ?? 0, slot.behind) - width;
    const left = Math.min(Math.max(FLOAT.edge, anchor), innerWidth - width - FLOAT.edge);
    slot.element.style.transform = `translate(${Math.round(left)}px, ${Math.round(y - height)}px)`;
  }
}

export const floatCount = () =>
  slots.filter((slot) => !slot.element.hidden).length;
