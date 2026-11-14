// On-screen buttons: held arrows steer, TRICK/PRO jump, LAND times the landing.
import { session } from "../app/session.mjs";
import { holdPointer, releasePointer } from "./movement.mjs";

const JUMP_ACTIONS = ["jump", "pro"];

function trigger(action) {
  if (JUMP_ACTIONS.includes(action)) session.run.jump(action === "pro");
  if (action === "catch") session.run.catch();
}

function wireButton(button) {
  // Keyboard activation of a focused button (detail 0); pointer input is handled below.
  button.addEventListener("click", (event) => {
    if (event.detail !== 0 || session.state !== "playing") return;
    trigger(button.dataset.action);
  });
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (session.state !== "playing") return;
    const action = button.dataset.action;
    if (JUMP_ACTIONS.includes(action) || action === "catch") {
      trigger(action);
      return;
    }
    button.setPointerCapture(event.pointerId);
    holdPointer(event.pointerId, action);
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

export function wireTouch() {
  document.querySelectorAll("[data-action]").forEach(wireButton);
}
