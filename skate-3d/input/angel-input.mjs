// Input of the angel section (spec 16.3): WASD or the arrow keys give a direction; a finger (or a
// held mouse button) anywhere on the picture drags the angel relative to where it was, so the
// finger never covers the figure. One CSS pixel of finger travel moves it 1.25 game pixels.
import { PIXELS_PER_UNIT } from "../render/pixel-grid.mjs";

const KEYS = Object.freeze({
  KeyW: "up",
  ArrowUp: "up",
  KeyS: "down",
  ArrowDown: "down",
  KeyA: "left",
  ArrowLeft: "left",
  KeyD: "right",
  ArrowRight: "right",
});
export const DRAG_GAIN = 1.25;
const IGNORED = "button,a,input,label,form,.dialog,.toolbar";

const held = new Set();
let drag = null;

export const isAngelKey = (code) => code in KEYS;

export function angelKey(code, down) {
  const direction = KEYS[code];
  if (!direction) return false;
  if (down) held.add(direction);
  else held.delete(direction);
  return true;
}

export function angelAxis() {
  const has = (direction) => (held.has(direction) ? 1 : 0);
  return [has("right") - has("left"), has("up") - has("down")];
}

// position: the angel's field position when the finger lands; scale: device px per game pixel.
export function startDrag(event, position, scale) {
  if (event.target.closest?.(IGNORED)) return false;
  const unitsPerCss = (window.devicePixelRatio || 1) / scale / PIXELS_PER_UNIT;
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, from: { ...position }, unitsPerCss };
  return true;
}

export function moveDrag(event) {
  if (!drag || event.pointerId !== drag.id) return;
  drag.dx = event.clientX - drag.x;
  drag.dy = event.clientY - drag.y;
}

export function endDrag(event) {
  if (drag && (!event || event.pointerId === drag.id)) drag = null;
}

// The field point the finger asks for, or null without a finger.
export function dragTarget() {
  if (!drag) return null;
  const share = drag.unitsPerCss * DRAG_GAIN;
  return { x: drag.from.x + (drag.dx || 0) * share, y: drag.from.y - (drag.dy || 0) * share };
}

// A finger dragged past the field edge does not have to come back first: the start point follows.
export function keepDragInside({ left, right, bottom, top }) {
  const target = dragTarget();
  if (!target) return;
  const share = drag.unitsPerCss * DRAG_GAIN;
  const x = Math.max(left, Math.min(right, target.x));
  const y = Math.max(bottom, Math.min(top, target.y));
  drag.from = { x: x - (drag.dx || 0) * share, y: y + (drag.dy || 0) * share };
}

export function clearAngelInput() {
  held.clear();
  drag = null;
}
