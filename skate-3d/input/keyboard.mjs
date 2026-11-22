// Keyboard: game actions while playing, pause, start from the intro, help dialog focus trap.
import { session } from "../app/session.mjs";
import { pause, resume, start } from "../app/states.mjs";
import { handleHelpKey } from "../ui/menus.mjs";
import { KEY_ACTIONS, SCROLL_KEYS } from "./actions.mjs";
import { holdKey, releaseKey } from "./held-actions.mjs";

function onKeyDown(event) {
  // Typing stays inside forms; buttons retain their native Enter/Space action.
  if (event.target.closest?.("input,textarea,select,[contenteditable]")) return;
  const action = KEY_ACTIONS[event.code];
  if (session.state === "playing" && action) {
    event.preventDefault();
    if (!event.repeat) holdKey(event.code, action);
    return;
  }
  if (handleHelpKey(event)) return;
  if (event.repeat) return;
  if (event.code === "KeyP" || event.code === "Escape") {
    if (session.state === "playing") pause();
    else resume();
    return;
  }
  if (
    event.target.closest?.("button,a[href]") &&
    ["Space", "Enter"].includes(event.code)
  )
    return;
  if (SCROLL_KEYS.includes(event.code)) event.preventDefault();
  if (session.state === "intro" && event.code === "Enter") start();
}

export function wireKeyboard() {
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", (event) => releaseKey(event.code));
}
