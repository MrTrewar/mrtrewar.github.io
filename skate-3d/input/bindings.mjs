// Rebindable keys (spec 3.1, phase 4): two slots per action, stored per browser. The settings
// dialog (ui/key-settings.mjs) calls assignKey() and saveBindings(); the game reads keyMap().
import { STRINGS } from "../i18n/strings.de.mjs";
import { ACTION_TABLE, RESERVED_KEYS } from "./actions.mjs";

export const BINDINGS_KEY = "jungle-ride:ride-v5:keys";
export const SLOTS = 2;

const freeze = (bindings) =>
  Object.freeze(
    Object.fromEntries(
      Object.entries(bindings).map(([action, keys]) => [
        action,
        Object.freeze([...keys]),
      ]),
    ),
  );

export const defaultBindings = () =>
  freeze(
    Object.fromEntries(ACTION_TABLE.map((entry) => [entry.id, entry.keys])),
  );

const validCode = (code) =>
  typeof code === "string" &&
  /^[A-Za-z0-9]{2,24}$/.test(code) &&
  !RESERVED_KEYS.includes(code);

// Code → action for the keyboard handler.
export function keyMap(bindings) {
  const map = new Map();
  for (const [action, keys] of Object.entries(bindings))
    for (const code of keys) if (code) map.set(code, action);
  return map;
}

// Puts `code` into `slot` of `action`; any other place that had the code is emptied.
export function rebind(bindings, action, slot, code) {
  const fits =
    action in bindings && slot >= 0 && slot < SLOTS && validCode(code);
  if (!fits) return { bindings, ok: false };
  const next = Object.fromEntries(
    Object.entries(bindings).map(([id, keys]) => [
      id,
      keys.map((key) => (key === code ? null : key)),
    ]),
  );
  next[action][slot] = code;
  return { bindings: freeze(next), ok: true };
}

const placeOf = (bindings, code) => {
  for (const [action, keys] of Object.entries(bindings)) {
    const slot = keys.indexOf(code);
    if (slot >= 0) return { action, slot };
  }
  return null;
};

// The settings dialog: puts `code` into `slot` of `action`. A key that belongs elsewhere swaps
// places with the key it replaces, so no key is bound twice and no action loses its last key.
// Returns { bindings, ok, reason?, moved? } — reason "reserved" or "last"; moved names the other
// action that received the replaced key (or lost the code).
export function assignKey(bindings, action, slot, code) {
  const fits = action in bindings && slot >= 0 && slot < SLOTS;
  if (!fits || !validCode(code))
    return { bindings, ok: false, reason: "reserved" };
  const other = placeOf(bindings, code);
  if (other && other.action === action && other.slot === slot)
    return { bindings, ok: true };
  const replaced = bindings[action][slot];
  const next = Object.fromEntries(
    Object.entries(bindings).map(([id, keys]) => [id, [...keys]]),
  );
  next[action][slot] = code;
  if (other) next[other.action][other.slot] = replaced;
  const empty = Object.entries(next).find(([, keys]) => !keys.some(Boolean));
  if (empty)
    return { bindings, ok: false, reason: "last", moved: { action: empty[0] } };
  return {
    bindings: freeze(next),
    ok: true,
    moved: other ? { action: other.action, code: replaced } : undefined,
  };
}

// Stored bindings are taken over only when every action has valid slots and no key repeats.
function parseBindings(text) {
  const defaults = defaultBindings();
  try {
    const data = JSON.parse(text);
    const codes = [];
    for (const action of Object.keys(defaults)) {
      const keys = data?.[action];
      if (!Array.isArray(keys) || keys.length !== SLOTS) return defaults;
      for (const code of keys) {
        if (code === null) continue;
        if (!validCode(code) || codes.includes(code)) return defaults;
        codes.push(code);
      }
    }
    return freeze(
      Object.fromEntries(
        Object.keys(defaults).map((action) => [action, data[action]]),
      ),
    );
  } catch {
    return defaults;
  }
}

export function readBindings(storage) {
  try {
    const text = storage.getItem(BINDINGS_KEY);
    return text === null ? defaultBindings() : parseBindings(text);
  } catch {
    return defaultBindings();
  }
}

export function saveBindings(storage, bindings) {
  storage.setItem(BINDINGS_KEY, JSON.stringify(bindings));
}

// "KeyD" → "D", "Digit4" → "4", named keys from i18n/hud.de.mjs.
export function keyLabel(code) {
  if (!code) return STRINGS.keys.unknown;
  if (code in STRINGS.keys) return STRINGS.keys[code];
  const match = /^(?:Key|Digit|Numpad)(.+)$/.exec(code);
  return (match ? match[1] : code).toUpperCase();
}

// The bindings in use; the keyboard handler and the key cues read them.
const active = { keys: defaultBindings(), map: keyMap(defaultBindings()) };

export function setBindings(keys) {
  active.keys = keys;
  active.map = keyMap(keys);
}

export const activeBindings = () => active.keys;
export const actionForKey = (code) => active.map.get(code);
// The first bound key of an action as key-cap text.
export const actionKeyLabel = (action) =>
  keyLabel(active.keys[action]?.find(Boolean));
