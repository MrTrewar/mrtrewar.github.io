// Tab and Shift+Tab cycle inside an open dialog (help, pause, result card), so keyboard focus
// never wanders to the page behind it. Returns true when the key was a Tab handled here.
const FOCUSABLE = "button:not(:disabled),a[href],input:not([hidden])";

export function cycleFocus(event, container) {
  if (event.code !== "Tab" || !container || container.hidden) return false;
  const items = [...container.querySelectorAll(FOCUSABLE)].filter(
    (item) => !item.closest("[hidden]"),
  );
  if (!items.length) return false;
  const first = items[0];
  const last = items.at(-1);
  const outside = !container.contains(document.activeElement);
  if (outside || (event.shiftKey && document.activeElement === first)) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
  return true;
}
