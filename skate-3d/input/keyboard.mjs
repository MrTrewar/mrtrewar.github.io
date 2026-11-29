// Keyboard: game actions from the rebindable table while playing (and during the 3-2-1, so a key
// can be held into the run), pause, start from the intro, restart after a crash, focus traps of the
// dialogs, pause and result card. Form fields keep every key (the name field only when focused).
import { $ } from "../app/dom.mjs";
import { safeStorage, session } from "../app/session.mjs";
import { counting, togglePause } from "../app/pause-flow.mjs";
import { afterCrashInput, start } from "../app/states.mjs";
import { handleDialogKey } from "../ui/dialogs.mjs";
import { cycleFocus } from "../ui/focus-trap.mjs";
import { PAUSE_KEYS, RESTART_KEYS, SCROLL_KEYS } from "./actions.mjs";
import { angelKey } from "./angel-input.mjs";
import {
  actionForKey,
  defaultBindings,
  readBindings,
  setBindings,
} from "./bindings.mjs";
import { holdKey, releaseKey } from "./held-actions.mjs";

function onKeyDown(event) {
  // Typing stays inside forms; buttons retain their native Enter/Space action.
  if (event.target.closest?.("input,textarea,select,[contenteditable]")) return;
  const action = actionForKey(event.code);
  // Angel section (spec 16.3): WASD and the arrows fly, fire runs by itself.
  if (session.state === "angel" && angelKey(event.code, true)) {
    event.preventDefault();
    return;
  }
  if ((session.state === "playing" || counting()) && action) {
    event.preventDefault();
    if (!event.repeat) holdKey(event.code, action);
    return;
  }
  if (handleDialogKey(event)) return;
  // Pause and result card keep Tab inside (spec 10: dialogs work with the keyboard).
  if (session.state === "paused" && cycleFocus(event, $("pause-panel"))) return;
  if (session.state === "over" && cycleFocus(event, $("end"))) return;
  if (event.repeat) return;
  if (PAUSE_KEYS.includes(event.code)) {
    togglePause();
    return;
  }
  if (
    event.target.closest?.("button,a[href]") &&
    ["Space", "Enter"].includes(event.code)
  )
    return;
  if (SCROLL_KEYS.includes(event.code)) event.preventDefault();
  // After a crash Space and Enter skip the angel section or start the next run (spec 16.1).
  const afterCrash = ["crashing", "over"].includes(session.state);
  if (afterCrash && RESTART_KEYS.includes(event.code)) {
    event.preventDefault();
    afterCrashInput();
    return;
  }
  if (session.state === "intro" && event.code === "Enter") start();
}

export function wireKeyboard() {
  setBindings(safeStorage(readBindings, defaultBindings()));
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", (event) => {
    releaseKey(event.code);
    angelKey(event.code, false);
  });
}
