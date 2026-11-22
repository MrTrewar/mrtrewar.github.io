// Settings dialog (spec 10): sound with effect and music volume, vibration, reduced motion,
// assist and the key bindings. Switches are buttons with aria-pressed and a visible AN/AUS.
// ui/settings.mjs wires it, ui/key-settings.mjs fills the binding grid.
import { ACTION_TABLE } from "../../input/actions.mjs";
import { SLOTS } from "../../input/bindings.mjs";
import { el } from "./build.mjs";
import { dialogHeading } from "./dialog-view.mjs";

const hint = (id, path) =>
  el("p", { id, class: "setting-hint", "data-i18n": path });

function switchRow(name, path, hintPath) {
  const hintId = hintPath ? `set-${name}-hint` : null;
  return el(
    "div",
    { class: "setting-row" },
    el("span", { id: `set-${name}-label`, "data-i18n": path }),
    el("button", {
      id: `set-${name}`,
      type: "button",
      class: "switch",
      "aria-pressed": "false",
      "aria-labelledby": `set-${name}-label`,
      "aria-describedby": hintId,
    }),
    hintPath ? hint(hintId, hintPath) : null,
  );
}

function rangeRow(name, path, hintPath) {
  const hintId = hintPath ? `set-${name}-hint` : null;
  return el(
    "div",
    { class: "setting-row" },
    el("label", { for: `set-${name}`, "data-i18n": path }),
    el(
      "span",
      { class: "range" },
      el("input", {
        id: `set-${name}`,
        type: "range",
        min: 0,
        max: 100,
        step: 10,
        "aria-describedby": hintId,
      }),
      el("output", { id: `set-${name}-value`, for: `set-${name}` }),
    ),
    hintPath ? hint(hintId, hintPath) : null,
  );
}

function keyRow(entry) {
  const slots = Array.from({ length: SLOTS }, (_, slot) =>
    el("button", {
      type: "button",
      class: "key-slot",
      "data-bind-action": entry.id,
      "data-bind-slot": slot,
    }),
  );
  return el(
    "div",
    { class: "key-row" },
    el("span", { "data-i18n": `settings.actions.${entry.id}` }),
    ...slots,
  );
}

function keysSection() {
  return el(
    "section",
    {
      id: "keys-section",
      class: "keys-section",
      "aria-labelledby": "keys-title",
    },
    el("h3", { id: "keys-title", "data-i18n": "settings.keysTitle" }),
    el("p", { class: "setting-hint", "data-i18n": "settings.keysHint" }),
    el("div", { class: "key-grid" }, ...ACTION_TABLE.map(keyRow)),
    el(
      "div",
      { class: "keys-footer" },
      el("button", {
        id: "keys-reset",
        type: "button",
        class: "secondary",
        "data-i18n": "settings.reset",
      }),
      el("p", { id: "keys-status", class: "keys-status", role: "status" }),
    ),
  );
}

export function buildSettingsView(parent) {
  parent.append(
    el(
      "section",
      {
        id: "settings-detail",
        class: "modal-layer",
        hidden: true,
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": "settings-title",
      },
      el(
        "div",
        { class: "dialog settings-dialog" },
        dialogHeading("settings", "settings"),
        el(
          "div",
          { class: "settings-grid" },
          el(
            "div",
            { class: "settings-group" },
            switchRow("sound", "settings.sound"),
            rangeRow("effects", "settings.effects"),
            rangeRow("music", "settings.music", "settings.musicHint"),
          ),
          el(
            "div",
            { class: "settings-group" },
            switchRow(
              "vibration",
              "settings.vibration",
              "settings.vibrationHint",
            ),
            switchRow("motion", "settings.motion", "settings.motionHint"),
            switchRow("assist", "settings.assist", "settings.assistHint"),
          ),
        ),
        keysSection(),
        el("button", {
          id: "settings-close",
          class: "primary",
          type: "button",
          "data-i18n": "settings.close",
        }),
      ),
    ),
  );
}
