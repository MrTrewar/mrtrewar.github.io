// Held keys and touch pointers combined into one steering axis.
import { session } from "../app/session.mjs";

const LEFT_KEYS = ["KeyA", "ArrowLeft"];
const RIGHT_KEYS = ["KeyD", "ArrowRight"];
export const STEER_KEYS = [...LEFT_KEYS, ...RIGHT_KEYS];

const heldKeys = new Set();
const heldPointers = new Map();

export function updateMovement() {
  const { run } = session;
  if (!run) return;
  const pointers = [...heldPointers.values()];
  const left =
    LEFT_KEYS.some((code) => heldKeys.has(code)) || pointers.includes("left");
  const right =
    RIGHT_KEYS.some((code) => heldKeys.has(code)) || pointers.includes("right");
  run.steer(Number(right) - Number(left));
}

export function clearMovement(clearBuffers = true) {
  heldKeys.clear();
  heldPointers.clear();
  const { run } = session;
  if (!run) return;
  run.steer(0);
  if (!clearBuffers) return;
  run.buffer = 0;
  run.catchBuffer = 0;
}

export function holdKey(code) {
  heldKeys.add(code);
  updateMovement();
}

export function releaseKey(code) {
  heldKeys.delete(code);
  updateMovement();
}

export function holdPointer(pointerId, action) {
  heldPointers.set(pointerId, action);
  updateMovement();
}

export function releasePointer(pointerId) {
  heldPointers.delete(pointerId);
  updateMovement();
}
