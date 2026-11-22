// Points rising next to the rider (spec 10): a few reused elements, placed at the rider's head
// when they appear, rising and fading on the game clock (pause holds them, captures stay exact).
import { $ } from "../app/dom.mjs";
import { session } from "../app/session.mjs";
import { riderScreenPoint } from "../render/rider.mjs";

export const FLOAT = Object.freeze({
  life: 0.9,
  fadeFrom: 0.55,
  risePerSecond: 52,
  offsetX: 26,
  headHeight: 3.4,
  slots: 3,
  stackStep: 24,
});

const slots = [];

function freeSlot() {
  if (slots.length < FLOAT.slots) {
    const element = document.createElement("span");
    element.hidden = true;
    $("float-points").append(element);
    const slot = { element, born: -Infinity, x: 0, y: 0 };
    slots.push(slot);
    return slot;
  }
  return slots.reduce((oldest, slot) =>
    slot.born < oldest.born ? slot : oldest,
  );
}

const age = (slot) => session.visualTime - slot.born;

export function floatText(text, kind) {
  const point = riderScreenPoint(FLOAT.headHeight);
  if (!point) return;
  // A text that is still young pushes the new one up, so two landings do not overlap.
  const young = slots.filter((slot) => age(slot) < FLOAT.fadeFrom).length;
  const slot = freeSlot();
  Object.assign(slot, {
    born: session.visualTime,
    x: point.x + FLOAT.offsetX,
    y: point.y - young * FLOAT.stackStep,
  });
  slot.element.textContent = text;
  slot.element.dataset.kind = kind;
}

export function clearFloats() {
  for (const slot of slots) {
    slot.born = -Infinity;
    slot.element.hidden = true;
  }
}

export function updateFloats() {
  const showing = ["playing", "paused"].includes(session.state);
  for (const slot of slots) {
    const seconds = age(slot);
    slot.element.hidden = !showing || seconds >= FLOAT.life;
    if (slot.element.hidden) continue;
    const fade = Math.max(0, seconds - FLOAT.fadeFrom);
    slot.element.style.opacity = String(
      1 - fade / (FLOAT.life - FLOAT.fadeFrom),
    );
    slot.element.style.transform = `translate(${Math.round(slot.x)}px, ${Math.round(slot.y - seconds * FLOAT.risePerSecond)}px)`;
  }
}

export const floatCount = () =>
  slots.filter((slot) => !slot.element.hidden).length;
