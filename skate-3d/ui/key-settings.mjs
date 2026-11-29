// Key binding grid of the settings dialog (spec 3.1, 10): choose a slot, press the new key. A key
// that belongs to another action swaps places (input/bindings.mjs assignKey), reserved keys and a
// change that would leave an action without keys are refused with a message. Escape or Tab cancel.
import { $ } from "../app/dom.mjs";
import { safeStorage } from "../app/session.mjs";
import {
  activeBindings,
  assignKey,
  defaultBindings,
  keyLabel,
  saveBindings,
  setBindings,
} from "../input/bindings.mjs";
import { renderKeyTexts } from "./help.mjs";
import { t } from "./i18n.mjs";

const capture = { slot: null };
const CANCEL_KEYS = Object.freeze(["Escape", "Tab"]);

const actionName = (action) => t(`settings.actions.${action}`);

export function renderKeys() {
  const bindings = activeBindings();
  for (const button of document.querySelectorAll("[data-bind-action]")) {
    const { bindAction: action, bindSlot } = button.dataset;
    const code = bindings[action][Number(bindSlot)];
    const waiting = capture.slot === button;
    button.textContent = waiting
      ? t("settings.waiting")
      : code
        ? keyLabel(code)
        : t("settings.empty");
    button.setAttribute("aria-pressed", String(waiting));
    button.setAttribute(
      "aria-label",
      t("settings.slotLabel", {
        action: actionName(action),
        slot: Number(bindSlot) + 1,
        key: code ? keyLabel(code) : t("settings.empty"),
      }),
    );
  }
}

const say = (path, params = {}) => {
  $("keys-status").textContent = t(`settings.status.${path}`, params);
};

function store(bindings) {
  setBindings(bindings);
  renderKeys();
  renderKeyTexts();
  return safeStorage((storage) => {
    saveBindings(storage, bindings);
    return true;
  }, false);
}

export function cancelCapture() {
  if (!capture.slot) return;
  capture.slot = null;
  renderKeys();
}

function assign(code) {
  const button = capture.slot;
  capture.slot = null;
  const { bindAction: action, bindSlot } = button.dataset;
  const result = assignKey(activeBindings(), action, Number(bindSlot), code);
  if (!result.ok) {
    renderKeys();
    if (result.reason === "last")
      say("last", { action: actionName(result.moved.action) });
    else say("reserved", { key: keyLabel(code) });
    return;
  }
  const saved = store(result.bindings);
  if (!saved) say("notSaved");
  else if (result.moved?.code)
    say("moved", {
      key: keyLabel(result.moved.code),
      action: actionName(result.moved.action),
    });
  else say("saved", { key: keyLabel(code) });
}

// Capture phase: while a slot waits, the key goes here and nowhere else.
function onCaptureKey(event) {
  if (!capture.slot) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (event.repeat) return;
  const button = capture.slot;
  if (CANCEL_KEYS.includes(event.code)) cancelCapture();
  else assign(event.code);
  button.focus({ preventScroll: true });
}

function startCapture(button) {
  capture.slot = capture.slot === button ? null : button;
  $("keys-status").textContent = "";
  renderKeys();
}

export function wireKeySettings() {
  for (const button of document.querySelectorAll("[data-bind-action]"))
    button.addEventListener("click", () => startCapture(button));
  $("keys-reset").addEventListener("click", () => {
    cancelCapture();
    say(store(defaultBindings()) ? "reset" : "notSaved");
  });
  window.addEventListener("keydown", onCaptureKey, { capture: true });
  renderKeys();
}
