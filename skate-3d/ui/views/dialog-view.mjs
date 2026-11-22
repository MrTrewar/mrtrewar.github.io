// Pause and help dialogs as templates (moved out of index.html in phase 4). The help content is
// filled by ui/help.mjs and ui/menus.mjs; part 2 of phase 4 shortens it to one screen.
import { el, symbol } from "./build.mjs";

function pausePanel() {
  return el(
    "section",
    {
      id: "pause-panel",
      class: "modal-layer",
      hidden: true,
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "pause-title",
    },
    el(
      "div",
      { class: "dialog compact" },
      el("p", { class: "eyebrow", "data-i18n": "pause.eyebrow" }),
      el("h2", { id: "pause-title", "data-i18n": "pause.title" }),
      el("p", { "data-i18n": "pause.text" }),
      el(
        "button",
        {
          id: "resume",
          type: "button",
          class: "primary",
          "data-i18n-segments": "pause.resumeSegments",
        },
        el("span", { "aria-hidden": "true" }, symbol("↗")),
      ),
      el("button", {
        id: "pause-restart",
        type: "button",
        class: "secondary",
        "data-i18n": "pause.restart",
      }),
      el("button", {
        id: "pause-menu",
        type: "button",
        class: "secondary",
        "data-i18n": "pause.menu",
      }),
    ),
  );
}

const helpList = (name) =>
  el("dl", { class: "control-list", "data-help-list": name });

function helpDialog() {
  return el(
    "div",
    { class: "dialog help-dialog" },
    el(
      "div",
      { class: "help-heading" },
      el(
        "div",
        {},
        el("p", { class: "eyebrow", "data-i18n": "help.eyebrow" }),
        el(
          "h2",
          { id: "help-title", "data-i18n-segments": "help.title" },
          el("br"),
        ),
      ),
      el(
        "button",
        {
          id: "help-close-top",
          class: "help-dismiss",
          type: "button",
          "data-i18n-attr": "aria-label:help.closeLabel",
        },
        symbol("×"),
      ),
    ),
    el("p", { "data-i18n": "help.intro" }),
    el("h3", { "data-i18n": "help.controlsTitle" }),
    helpList("controls"),
    el("h3", { "data-i18n": "help.courseTitle" }),
    helpList("course"),
    el("h3", { "data-i18n": "help.boardsTitle" }),
    el("p", { "data-i18n": "help.boardsIntro" }),
    el("ul", { id: "challenges", class: "challenges" }),
    el("p", { "data-i18n": "help.boardsOutro" }),
    el("div", {
      id: "deck-options",
      class: "deck-options",
      role: "group",
      "data-i18n-attr": "aria-label:boards.optionsLabel",
    }),
    el("p", { id: "deck-status", class: "deck-status", role: "status" }),
    el("h3", { "data-i18n": "help.recordsTitle" }),
    el("p", { "data-i18n": "help.recordsDaily" }),
    el("p", { "data-i18n": "help.recordsLocal" }),
    el("button", {
      id: "help-close",
      class: "primary",
      type: "button",
      "data-i18n": "help.close",
    }),
  );
}

export function buildDialogViews(parent) {
  parent.append(
    pausePanel(),
    el(
      "section",
      {
        id: "help-detail",
        class: "modal-layer",
        hidden: true,
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": "help-title",
      },
      helpDialog(),
    ),
  );
}
