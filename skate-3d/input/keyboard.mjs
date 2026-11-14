// Keyboard: steering, jumps, landing timing, pause and the help dialog focus trap.
import { pause, resume, start } from "../app/states.mjs";
import { session } from "../app/session.mjs";
import { handleHelpKey } from "../ui/menus.mjs";
import { STEER_KEYS, holdKey, releaseKey } from "./movement.mjs";

const SCROLL_KEYS = ["Space", "ArrowLeft", "ArrowRight", "ArrowUp"];
const JUMP_KEYS = ["Space", "ArrowUp"];

function onKeyDown(event) {
  // Typing stays inside forms; buttons retain their native Enter/Space action.
  if (event.target.closest?.("input,textarea,select,[contenteditable]")) return;
  if (session.state === "playing" && STEER_KEYS.includes(event.code)) {
    event.preventDefault();
    holdKey(event.code);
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
  if (session.state === "intro" && event.code === "Enter") {
    start();
    return;
  }
  if (session.state !== "playing") return;
  if (JUMP_KEYS.includes(event.code)) session.run.jump(event.shiftKey);
  if (event.code === "KeyE") session.run.catch();
}

export function wireKeyboard() {
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", (event) => releaseKey(event.code));
}
