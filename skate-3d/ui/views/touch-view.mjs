// Touch buttons (spec 10): ← and → on the left, GRAB, FLIP and SPRUNG on the right. Sizes and
// places come from style/touch.css per layout (corners in landscape, a dock below the field in
// portrait); the actions come from the shared table in input/actions.mjs.
import { actionEntry } from "../../input/actions.mjs";
import { el, symbol } from "./build.mjs";

function arrowButton(touch, action, labelPath) {
  return el(
    "button",
    {
      type: "button",
      "data-action": touch,
      class: "touch-steer",
      "data-i18n-attr": `aria-label:${labelPath}`,
    },
    symbol(actionEntry(action).symbol),
  );
}

const trickButton = (touch, className, textPath, labelPath) =>
  el("button", {
    type: "button",
    "data-action": touch,
    class: className,
    "data-i18n": textPath,
    "data-i18n-attr": `aria-label:${labelPath}`,
  });

export function buildTouchView(parent) {
  parent.append(
    el(
      "div",
      {
        id: "touch-controls",
        class: "touch-controls",
        hidden: true,
        "data-i18n-attr": "aria-label:touch.label",
      },
      el(
        "div",
        { class: "steer-controls" },
        arrowButton("left", "brake", "touch.left"),
        arrowButton("right", "push", "touch.right"),
      ),
      el(
        "div",
        { class: "trick-controls" },
        trickButton(
          "grab",
          "touch-extra touch-grab",
          "touch.grab",
          "touch.grabLabel",
        ),
        trickButton(
          "flip",
          "touch-extra touch-flip",
          "touch.flip",
          "touch.flipLabel",
        ),
        trickButton("jump", "touch-jump", "touch.jump", "touch.jumpLabel"),
      ),
    ),
  );
}
