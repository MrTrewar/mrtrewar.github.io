// "Erste Line" (spec 10): the lesson block in the display band (count, title, one sentence with
// key caps), the skip button next to PAUSE, the dialog after the last lesson; and the 3-2-1 of the
// pause. ui/tutorial.mjs and ui/countdown.mjs fill them.
import { el } from "./build.mjs";

function lessonBlock() {
  return el(
    "div",
    {
      id: "tutorial-block",
      class: "tutorial-block",
      "data-hud": "tutorial",
      hidden: true,
    },
    el(
      "p",
      { class: "tutorial-step" },
      el("span", { "data-i18n": "tutorial.name" }),
      el("b", { id: "tutorial-count", class: "num" }),
      el("strong", { id: "tutorial-title" }),
    ),
    el("p", {
      id: "tutorial-text",
      class: "tutorial-text",
      "aria-live": "polite",
    }),
  );
}

function doneDialog() {
  return el(
    "section",
    {
      id: "tutorial-done",
      class: "modal-layer",
      hidden: true,
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "tutorial-done-title",
    },
    el(
      "div",
      { class: "dialog compact" },
      el("p", { class: "eyebrow", "data-i18n": "tutorial.doneEyebrow" }),
      el("h2", {
        id: "tutorial-done-title",
        "data-i18n": "tutorial.doneTitle",
      }),
      el("p", { "data-i18n": "tutorial.doneText" }),
      el("button", {
        id: "tutorial-start",
        type: "button",
        class: "primary",
        "data-i18n": "tutorial.doneStart",
      }),
      el("button", {
        id: "tutorial-menu",
        type: "button",
        class: "secondary",
        "data-i18n": "tutorial.doneMenu",
      }),
    ),
  );
}

function countdown() {
  return el(
    "div",
    { id: "countdown", class: "countdown", hidden: true, role: "status" },
    el("span", { "data-i18n": "countdown.label" }),
    el("strong", { id: "countdown-value", class: "num" }),
  );
}

export function buildTutorialView(parent) {
  document.getElementById("hud")?.append(lessonBlock());
  document.querySelector(".toolbar")?.prepend(
    el("button", {
      id: "tutorial-skip",
      class: "tool",
      type: "button",
      hidden: true,
      "data-i18n": "tutorial.skip",
      "data-i18n-attr": "aria-label:tutorial.skipLabel",
    }),
  );
  parent.append(doneDialog(), countdown());
}
