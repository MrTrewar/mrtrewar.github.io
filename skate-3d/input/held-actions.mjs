// Keys and touch pointers held per action. An action is down while any of its sources is held;
// every change goes through the session recorder, so the input log matches what the run saw.
import { session } from "../app/session.mjs";
import { ACTIONS } from "../sim/constants.mjs";

const heldKeys = new Map();
const heldPointers = new Map();

function isHeld(action) {
  for (const held of heldKeys.values()) if (held === action) return true;
  for (const held of heldPointers.values()) if (held === action) return true;
  return false;
}

function sync(action) {
  const { recorder } = session;
  if (!recorder || !action) return;
  recorder.setAction(action, isHeld(action));
}

export function holdKey(code, action) {
  heldKeys.set(code, action);
  sync(action);
}

export function releaseKey(code) {
  const action = heldKeys.get(code);
  heldKeys.delete(code);
  sync(action);
}

export function holdPointer(pointerId, action) {
  heldPointers.set(pointerId, action);
  sync(action);
}

export function releasePointer(pointerId) {
  const action = heldPointers.get(pointerId);
  heldPointers.delete(pointerId);
  sync(action);
}

// Releases every source (pause, crash, new run).
export function clearHeld() {
  heldKeys.clear();
  heldPointers.clear();
  for (const action of ACTIONS) session.recorder?.setAction(action, false);
}
