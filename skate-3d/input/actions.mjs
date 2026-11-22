// The one action table (spec 3.1): default keys, touch button, touch symbol and cue of every game
// action. Keyboard bindings (input/bindings.mjs), the touch buttons (ui/views/touch-view.mjs) and
// the key cues over the rider (ui/rider-tags.mjs) all read it.
export const ACTION_TABLE = Object.freeze(
  [
    { id: "brake", keys: ["KeyA", "ArrowLeft"], touch: "left", symbol: "←" },
    { id: "push", keys: ["KeyD", "ArrowRight"], touch: "right", symbol: "→" },
    { id: "jump", keys: ["Space", null], touch: "jump", symbol: "↑" },
    { id: "flip", keys: ["KeyW", "ArrowUp"], touch: "flip", symbol: "↑" },
    { id: "grab", keys: ["KeyS", "ArrowDown"], touch: "grab", symbol: "↓" },
  ].map((entry) =>
    Object.freeze({ ...entry, keys: Object.freeze(entry.keys) }),
  ),
);

export const actionEntry = (id) =>
  ACTION_TABLE.find((entry) => entry.id === id);

// data-action of the on-screen buttons → game action.
export const TOUCH_ACTIONS = Object.freeze(
  Object.fromEntries(ACTION_TABLE.map((entry) => [entry.touch, entry.id])),
);

// Keys with a fixed meaning outside the game actions; they cannot be rebound.
export const PAUSE_KEYS = Object.freeze(["KeyP", "Escape"]);
export const RESTART_KEYS = Object.freeze(["Space", "Enter", "NumpadEnter"]);
export const RESERVED_KEYS = Object.freeze([
  ...PAUSE_KEYS,
  "Enter",
  "NumpadEnter",
  "Tab",
]);

// Keys whose default (page scroll) is suppressed while playing.
export const SCROLL_KEYS = Object.freeze([
  "Space",
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
]);
