// Key cap text for an action: the bound keys on a keyboard, the button on touch screens. Help,
// quick help, tutorial texts, key cues and the result card all ask here, so they always show the
// current bindings (input/bindings.mjs). Pure apart from the bindings passed in.
import { STRINGS } from "../i18n/strings.de.mjs";
import { PAUSE_KEYS, actionEntry } from "../input/actions.mjs";
import { keyLabel } from "../input/bindings.mjs";

// Touch: the arrows show their symbol, the trick buttons their word, pause its tool button.
function touchName(action) {
  if (action === "pause") return STRINGS.toolbar.pauseSegments[0].trim();
  if (action === "push" || action === "brake")
    return actionEntry(action).symbol;
  return STRINGS.touch[action];
}

// All key caps of an action (both slots on a keyboard, one button on touch).
export function actionKeys(action, { touch, bindings }) {
  if (touch) return [touchName(action)];
  if (action === "pause") return PAUSE_KEYS.map(keyLabel);
  return bindings[action].filter(Boolean).map(keyLabel);
}

// The first key cap of an action.
export const actionKey = (action, options) => actionKeys(action, options)[0];

// "{push} halten" → pieces [text, { key: "D" }, text]; unknown placeholders stay as text.
export function keyPieces(template, options) {
  const pieces = [];
  let last = 0;
  for (const match of template.matchAll(/\{(\w+)\}/g)) {
    pieces.push(template.slice(last, match.index));
    const known = match[1] === "pause" || match[1] in options.bindings;
    pieces.push(known ? { key: actionKey(match[1], options) } : match[0]);
    last = match.index + match[0].length;
  }
  pieces.push(template.slice(last));
  return pieces.filter((piece) => piece !== "");
}

// Plain text with the key names filled in (aria labels, cues).
export const keyText = (template, options) =>
  keyPieces(template, options)
    .map((piece) => (typeof piece === "string" ? piece : piece.key))
    .join("");
