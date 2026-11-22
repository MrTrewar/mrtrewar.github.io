// Key codes and touch buttons → game actions (spec 3.1). Phase 4 adds rebinding on this table.
export const KEY_ACTIONS = Object.freeze({
  KeyD: "push",
  ArrowRight: "push",
  KeyA: "brake",
  ArrowLeft: "brake",
  Space: "jump",
  KeyW: "flip",
  ArrowUp: "flip",
  KeyS: "grab",
  ArrowDown: "grab",
});

// data-action of the on-screen buttons (phase 4 brings the five-button layout).
export const TOUCH_ACTIONS = Object.freeze({
  left: "brake",
  right: "push",
  jump: "jump",
  flip: "flip",
  grab: "grab",
});

// Keys whose default (page scroll) is suppressed while playing.
export const SCROLL_KEYS = Object.freeze([
  "Space",
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
]);
