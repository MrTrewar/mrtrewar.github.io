// Pause, help and boards dialogs as templates (moved out of index.html in phase 4). Help fits one
// screen since part 2 (ui/help.mjs fills the key caps); boards, wheel trails and the start world
// (what the sponsor levels unlock, phase 7) have their own dialog.
import { el, symbol } from "./build.mjs";

const layer = (id, labelledBy, ...children) =>
  el(
    "section",
    {
      id,
      class: "modal-layer",
      hidden: true,
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": labelledBy,
    },
    ...children,
  );

// Eyebrow, title (#<prefix>-title) and the × button (#<prefix>-close-top) of a dialog.
export function dialogHeading(name, prefix) {
  return el(
    "div",
    { class: "dialog-heading" },
    el(
      "div",
      {},
      el("p", { class: "eyebrow", "data-i18n": `${name}.eyebrow` }),
      el("h2", {
        id: `${prefix}-title`,
        "data-i18n": `${name}.title`,
      }),
    ),
    el(
      "button",
      {
        id: `${prefix}-close-top`,
        class: "dialog-dismiss",
        type: "button",
        "data-i18n-attr": `aria-label:${name}.closeLabel`,
      },
      symbol("×"),
    ),
  );
}

function pausePanel() {
  return layer(
    "pause-panel",
    "pause-title",
    el(
      "div",
      { class: "dialog compact pause-dialog" },
      el("p", { class: "eyebrow", "data-i18n": "pause.eyebrow" }),
      el("h2", { id: "pause-title", "data-i18n": "pause.title" }),
      el("p", { class: "pause-text", "data-i18n": "pause.text" }),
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
      el(
        "div",
        { class: "pause-actions" },
        el("button", {
          id: "pause-settings",
          type: "button",
          class: "secondary",
          "data-i18n": "pause.settings",
        }),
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
    ),
  );
}

function helpDialog() {
  return el(
    "div",
    { class: "dialog help-dialog" },
    dialogHeading("help", "help"),
    el(
      "div",
      { class: "help-columns" },
      el(
        "div",
        {},
        el("h3", { "data-i18n": "help.controlsTitle" }),
        el("dl", { class: "control-list", "data-help-list": "controls" }),
        el("p", { class: "help-landing", "data-i18n": "help.landing" }),
      ),
      el(
        "div",
        {},
        el("h3", { "data-i18n": "help.courseTitle" }),
        el("dl", { class: "course-list", "data-help-list": "course" }),
      ),
    ),
    el("button", {
      id: "help-close",
      class: "primary",
      type: "button",
      "data-i18n": "help.close",
    }),
  );
}

// One group of the boards dialog: board colours, wheel trails or start worlds (ui/boards.mjs).
function choiceGroup(kind, listId) {
  return el(
    "section",
    { class: "choice-group", "data-kind": kind },
    el("h3", { "data-i18n": `unlocks.kinds.${kind}` }),
    el("div", {
      id: listId,
      class: "deck-options",
      role: "group",
      "data-i18n-attr": `aria-label:unlocks.groupLabel.${kind}`,
    }),
  );
}

function boardsDialog() {
  return el(
    "div",
    { class: "dialog boards-dialog" },
    dialogHeading("boardsDialog", "boards"),
    el("p", { "data-i18n": "boardsDialog.intro" }),
    el("p", { id: "sponsor-level", class: "sponsor-level" }),
    el(
      "div",
      { class: "choice-groups" },
      choiceGroup("deck", "deck-options"),
      choiceGroup("trail", "trail-options"),
      choiceGroup("world", "world-options"),
      el("p", { id: "deck-status", class: "deck-status", role: "status" }),
    ),
    el("button", {
      id: "boards-close",
      class: "primary",
      type: "button",
      "data-i18n": "boardsDialog.close",
    }),
  );
}

export function buildDialogViews(parent) {
  parent.append(
    pausePanel(),
    layer("help-detail", "help-title", helpDialog()),
    layer("boards-detail", "boards-title", boardsDialog()),
  );
}
