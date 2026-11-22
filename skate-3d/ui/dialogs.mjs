// Modal dialogs over the start screen or the pause (help, boards, settings, end of the tutorial):
// open with focus inside, Tab stays inside, Escape closes the top one and focus goes back to the
// control that opened it (spec 10: dialogs work with the keyboard). Dialogs can stack (settings
// over the pause dialog).
import { $ } from "../app/dom.mjs";
import { cycleFocus } from "./focus-trap.mjs";

const stack = [];
const closers = new Map();

export const openDialogId = () => stack.at(-1)?.id ?? null;

// options.focus: id of the element to focus; options.toggle: button with aria-expanded;
// options.onClose: called after the dialog closed (Escape included).
export function openDialog(
  id,
  { focus, toggle, onClose, locked = false } = {},
) {
  if (stack.some((entry) => entry.id === id)) return;
  stack.push({ id, returnTo: document.activeElement, toggle, locked });
  if (onClose) closers.set(id, onClose);
  $(id).hidden = false;
  $(id).querySelector(".dialog").scrollTop = 0;
  toggle?.setAttribute("aria-expanded", "true");
  $(focus)?.focus({ preventScroll: true });
}

export function closeDialog(id = openDialogId()) {
  const index = stack.findIndex((entry) => entry.id === id);
  if (index < 0) return;
  const [entry] = stack.splice(index, 1);
  $(id).hidden = true;
  entry.toggle?.setAttribute("aria-expanded", "false");
  if (entry.returnTo?.isConnected && !entry.returnTo.closest("[hidden]"))
    entry.returnTo.focus({ preventScroll: true });
  const onClose = closers.get(id);
  closers.delete(id);
  onClose?.();
}

// Keyboard of the top dialog. Returns true when a dialog is open (it owns every key then).
// A locked dialog (end of the tutorial) has no Escape: it needs a choice.
export function handleDialogKey(event) {
  const top = stack.at(-1);
  if (!top) return false;
  if (event.code === "Escape" && !top.locked) {
    event.preventDefault();
    closeDialog(top.id);
    return true;
  }
  cycleFocus(event, $(top.id));
  return true;
}
