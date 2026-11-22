// The help fits one screen since phase 4 part 2 (spec 10): every action with its current keys, the
// landing rule, how to read the course. The long ride-v5 rule text with every number was cut; the
// numbers that stay must match sim/constants.mjs.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { STRINGS } from "../i18n/strings.de.mjs";
import { ACTION_TABLE } from "../input/actions.mjs";
import { COMBO } from "../sim/constants.mjs";
import { keyPieces, keyText } from "../ui/key-names.mjs";

const helpMarkup = readFileSync(
  new URL("../ui/views/dialog-view.mjs", import.meta.url),
  "utf8",
);
const help = STRINGS.help;
const desk = {
  touch: false,
  bindings: {
    push: ["KeyL", null],
    brake: ["KeyJ", null],
    jump: ["Space", null],
    flip: ["KeyI", null],
    grab: ["KeyK", null],
  },
};

test("the help lists every action and the pause", () => {
  const listed = help.controls.flatMap((row) => row.actions);
  for (const entry of ACTION_TABLE)
    assert.ok(listed.includes(entry.id), entry.id);
  assert.ok(listed.includes("pause"));
  assert.ok(help.controls.length <= 6, "one screen: at most six key rows");
});

test("the help names the landing rule and the course markings", () => {
  assert.match(help.landing, /PERFECT/);
  assert.match(help.landing, /BAIL/);
  const terms = help.course.map((row) => row.term);
  for (const term of ["ORANGE PFEILE", "BLAUE STEINE", "RAIL", "COMBO"])
    assert.ok(terms.includes(term), term);
  const combo = help.course.find((row) => row.term === "COMBO");
  assert.ok(combo.text.includes(`${COMBO.ringSeconds} s`));
});

test("the quick help shows the current keys, not fixed letters", () => {
  assert.equal(
    keyText(STRINGS.intro.quick[0], desk),
    "J L bewegen, auch in der Luft · Pfeile: L · Steine: J",
  );
  assert.ok(STRINGS.intro.quickTouch[0].startsWith("{brake} {push} bewegen"));
  for (const line of [...STRINGS.intro.quick, ...STRINGS.intro.quickTouch])
    assert.doesNotMatch(line, /\[/, line);
});

test("key placeholders become key caps, unknown ones stay text", () => {
  assert.deepEqual(keyPieces("{jump} drücken {nope}", desk), [
    { key: "LEERTASTE" },
    " drücken ",
    "{nope}",
  ]);
  assert.deepEqual(keyPieces("{flip}", { ...desk, touch: true }), [
    { key: STRINGS.touch.flip },
  ]);
});

test("help and boards are their own dialogs with labelled close buttons", () => {
  assert.match(helpMarkup, /id: "deck-status"[^}]+role: "status"/);
  assert.match(helpMarkup, /dialogHeading\("help", "help"\)/);
  assert.match(helpMarkup, /dialogHeading\("boardsDialog", "boards"\)/);
  assert.equal(STRINGS.help.closeLabel, "Hilfe schließen");
  assert.equal(STRINGS.boardsDialog.closeLabel, "Boards schließen");
  for (const list of ["controls", "course"])
    assert.match(helpMarkup, new RegExp(`"data-help-list": "${list}"`));
});
