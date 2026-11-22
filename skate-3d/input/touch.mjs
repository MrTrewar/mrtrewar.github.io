// On-screen buttons: every button holds its action while the finger stays on it.
import { flight } from "../app/angel-flow.mjs";
import { session } from "../app/session.mjs";
import { afterCrashInput } from "../app/states.mjs";
import { angelView } from "../render/angel-scene.mjs";
import { endDrag, moveDrag, startDrag } from "./angel-input.mjs";
import { TOUCH_ACTIONS } from "./actions.mjs";
import { holdPointer, releasePointer } from "./held-actions.mjs";

// Keyboard activation of a focused button (detail 0) taps the action for one frame.
const KEYBOARD_POINTER = "keyboard";

function wireButton(button) {
  const action = TOUCH_ACTIONS[button.dataset.action];
  if (!action) return;
  button.addEventListener("click", (event) => {
    if (event.detail !== 0 || session.state !== "playing") return;
    holdPointer(KEYBOARD_POINTER, action);
    requestAnimationFrame(() => releasePointer(KEYBOARD_POINTER));
  });
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (session.state !== "playing") return;
    holdPointer(event.pointerId, action);
    // The pointer can already be gone (quick tap, synthetic events); holding still works.
    try {
      button.setPointerCapture(event.pointerId);
    } catch {
      // without capture the release comes from pointerup on the button
    }
  });
  for (const eventName of [
    "pointerup",
    "pointercancel",
    "lostpointercapture",
  ]) {
    button.addEventListener(eventName, (event) =>
      releasePointer(event.pointerId),
    );
  }
}

// Angel section (spec 16.3): a finger anywhere drags the angel; a tap on the hint layer skips.
function wireAngel() {
  window.addEventListener("pointerdown", (event) => {
    if (session.state !== "angel" || !flight.run) return;
    if (startDrag(event, flight.run, angelView.grid.scale)) event.preventDefault();
  });
  window.addEventListener("pointermove", moveDrag);
  for (const name of ["pointerup", "pointercancel"])
    window.addEventListener(name, endDrag);
  document.getElementById("angel-skip").addEventListener("click", afterCrashInput);
}

export function wireTouch() {
  document.querySelectorAll("[data-action]").forEach(wireButton);
  wireAngel();
}
