// Key bindings (spec 3.1: every input runs through one action table, keys can be rebound).
import assert from "node:assert/strict";
import test from "node:test";

import { ACTION_TABLE, TOUCH_ACTIONS } from "../input/actions.mjs";
import {
  BINDINGS_KEY,
  assignKey,
  defaultBindings,
  keyLabel,
  keyMap,
  readBindings,
  rebind,
  saveBindings,
} from "../input/bindings.mjs";
import { ACTIONS } from "../sim/constants.mjs";

const memoryStorage = (initial = {}) => {
  const data = { ...initial };
  return {
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = String(value);
    },
    data,
  };
};

test("the action table covers every simulation action once, with a touch button each", () => {
  assert.deepEqual(
    ACTION_TABLE.map((entry) => entry.id).sort(),
    [...ACTIONS].sort(),
  );
  assert.deepEqual(Object.values(TOUCH_ACTIONS).sort(), [...ACTIONS].sort());
});

test("the defaults keep the keys of spec 3.1", () => {
  const map = keyMap(defaultBindings());
  assert.equal(map.get("KeyD"), "push");
  assert.equal(map.get("ArrowRight"), "push");
  assert.equal(map.get("KeyA"), "brake");
  assert.equal(map.get("Space"), "jump");
  assert.equal(map.get("KeyW"), "flip");
  assert.equal(map.get("ArrowDown"), "grab");
});

test("rebinding moves a key away from the action that had it", () => {
  const { bindings, ok } = rebind(defaultBindings(), "jump", 1, "KeyW");
  assert.equal(ok, true);
  const map = keyMap(bindings);
  assert.equal(map.get("KeyW"), "jump");
  assert.deepEqual(bindings.flip, [null, "ArrowUp"]);
});

test("pause, restart and focus keys cannot be bound", () => {
  for (const code of ["KeyP", "Escape", "Enter", "Tab"]) {
    const result = rebind(defaultBindings(), "push", 0, code);
    assert.equal(result.ok, false, code);
    assert.deepEqual(result.bindings, defaultBindings());
  }
});

test("bindings survive a reload and broken storage falls back to the defaults", () => {
  const storage = memoryStorage();
  const { bindings } = rebind(defaultBindings(), "push", 0, "KeyL");
  saveBindings(storage, bindings);
  assert.ok(storage.data[BINDINGS_KEY]);
  assert.equal(keyMap(readBindings(storage)).get("KeyL"), "push");
  assert.deepEqual(
    readBindings(memoryStorage({ [BINDINGS_KEY]: "{kaputt" })),
    defaultBindings(),
  );
  assert.deepEqual(
    readBindings(
      memoryStorage({ [BINDINGS_KEY]: '{"push":["KeyP"],"jump":[1]}' }),
    ),
    defaultBindings(),
    "reserved or invalid codes are not taken over",
  );
});

test("key caps show readable names", () => {
  assert.equal(keyLabel("KeyD"), "D");
  assert.equal(keyLabel("Digit4"), "4");
  assert.equal(keyLabel("Space"), "LEERTASTE");
  assert.equal(keyLabel("ArrowRight"), "→");
});

test("assigning a key that belongs to another action swaps the two keys", () => {
  const { bindings, ok, moved } = assignKey(
    defaultBindings(),
    "jump",
    0,
    "KeyW",
  );
  assert.equal(ok, true);
  assert.deepEqual(bindings.jump, ["KeyW", null]);
  assert.deepEqual(bindings.flip, ["Space", "ArrowUp"]);
  assert.deepEqual(moved, { action: "flip", code: "Space" });
  const codes = Object.values(bindings).flat().filter(Boolean);
  assert.equal(new Set(codes).size, codes.length, "no key bound twice");
});

test("an assignment that would leave an action without keys is refused", () => {
  // jump has only Space; push gets an empty second slot by giving ArrowRight to jump.
  const emptied = assignKey(defaultBindings(), "jump", 1, "ArrowRight");
  assert.equal(emptied.ok, true);
  assert.deepEqual(emptied.bindings.push, ["KeyD", null]);
  const result = assignKey(emptied.bindings, "push", 1, "Space");
  assert.equal(result.ok, true, "jump keeps ArrowRight");
  const lone = assignKey(defaultBindings(), "grab", 0, "Space");
  assert.equal(lone.ok, true, "a swap leaves KeyS for jump");
  const onlyKey = { ...defaultBindings(), push: ["KeyD", null] };
  const refused = assignKey(onlyKey, "push", 1, "Space");
  assert.equal(refused.ok, false);
  assert.equal(refused.reason, "last");
  assert.equal(refused.moved.action, "jump");
});

test("reserved keys cannot be assigned", () => {
  for (const code of ["KeyP", "Escape", "Tab", "Enter"])
    assert.equal(assignKey(defaultBindings(), "jump", 1, code).ok, false);
});
