// On-screen buttons (spec 10): every button holds its action while the finger stays on it.
// Edge guard: iOS starts its back/forward swipe from the left and right screen edge and the home
// gesture from the bottom; while a run is on, a touch that starts within EDGE_GUARD px of those
// edges is not handed to the browser (preventDefault on a non-passive touchstart), and the buttons
// keep at least that distance from the edges (style/touch.css).
import { flight } from "../app/angel-flow.mjs";
import { counting } from "../app/pause-flow.mjs";
import { session } from "../app/session.mjs";
import { afterCrashInput } from "../app/states.mjs";
import { angelView } from "../render/angel-scene.mjs";
import { endDrag, moveDrag, startDrag } from "./angel-input.mjs";
import { TOUCH_ACTIONS } from "./actions.mjs";
import { holdPointer, releasePointer } from "./held-actions.mjs";

// Keyboard activation of a focused button (detail 0) taps the action for one frame.
const KEYBOARD_POINTER = "keyboard";
export const EDGE_GUARD = 24;

function nearEdge(touch) {
  return (
    touch.clientX < EDGE_GUARD ||
    touch.clientX > innerWidth - EDGE_GUARD ||
    touch.clientY > innerHeight - EDGE_GUARD
  );
}

function guardEdges() {
  document.addEventListener(
    "touchstart",
    (event) => {
      const running = ["playing", "angel"].includes(session.state);
      if (running && [...event.changedTouches].some(nearEdge))
        event.preventDefault();
    },
    { passive: false },
  );
}

// A finger can rest on a button during the 3-2-1, so the run goes on with the action held.
const holdable = () => session.state === "playing" || counting();

function wireButton(button) {
  const action = TOUCH_ACTIONS[button.dataset.action];
  if (!action) return;
  button.addEventListener("click", (event) => {
    if (event.detail !== 0 || !holdable()) return;
    holdPointer(KEYBOARD_POINTER, action);
    requestAnimationFrame(() => releasePointer(KEYBOARD_POINTER));
  });
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (!holdable()) return;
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
  guardEdges();
}
