// Note "new version ready" (phase 7 part 2, spec 12): only on the start screen and the result
// card, never in a run. Elements are stand-ins with the hidden/disabled flags of the DOM.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";

import {
  NOTICE_STATES,
  UpdateNotice,
  noticeVisible,
} from "../ui/update-notice.mjs";

// Every session.state the game sets (app/*.mjs), with the ones outside the start screen and card.
const RUN_STATES = Object.freeze([
  "playing",
  "paused",
  "crashing",
  "angel",
  "finished",
  "error",
]);

// Every state the game code assigns to session.state.
function assignedStates() {
  const dir = new URL("../app/", import.meta.url);
  const sources = readdirSync(dir)
    .filter((name) => name.endsWith(".mjs"))
    .map((name) => readFileSync(new URL(name, dir), "utf8"));
  const found = sources.flatMap((source) => [
    ...source.matchAll(/session\.state = (?:session\.pausedFrom \|\| )?"(\w+)"/g),
  ]);
  return [...new Set(found.map((match) => match[1]))].sort();
}

function page() {
  const elements = {
    "update-notice": { hidden: true },
    "update-reload": { disabled: false },
  };
  const applied = [];
  const notice = new UpdateNotice((id) => elements[id]);
  return { elements, applied, notice };
}

test("the note never shows in a run, fall, angel flight, pause or tutorial end", () => {
  for (const state of RUN_STATES)
    assert.equal(
      noticeVisible({ offered: true, state, dialogOpen: false }),
      false,
      state,
    );
});

test("every state the game sets is either a run state or start screen/card", () => {
  assert.deepEqual(assignedStates(), [...RUN_STATES, ...NOTICE_STATES].sort());
});

test("the note shows on the start screen and the card when a version waits", () => {
  for (const state of NOTICE_STATES)
    assert.equal(
      noticeVisible({ offered: true, state, dialogOpen: false }),
      true,
    );
});

test("without a waiting version there is no note", () => {
  assert.equal(
    noticeVisible({ offered: false, state: "intro", dialogOpen: false }),
    false,
  );
});

test("an open dialog over the start screen hides the note", () => {
  assert.equal(
    noticeVisible({ offered: true, state: "intro", dialogOpen: true }),
    false,
  );
});

test("a version that arrives during a run waits for the card", () => {
  const { elements, notice } = page();
  notice.sync("playing");
  notice.offer(() => undefined);
  const seen = ["playing", "crashing", "angel", "over"].map((state) => {
    notice.sync(state);
    return elements["update-notice"].hidden;
  });
  assert.deepEqual(seen, [true, true, true, false]);
});

test("the note disappears when the next run starts", () => {
  const { elements, notice } = page();
  notice.offer(() => undefined);
  notice.sync("intro");
  notice.sync("playing");
  assert.equal(elements["update-notice"].hidden, true);
});

test("the reload button does nothing during a run", () => {
  const { applied, notice } = page();
  notice.offer(() => applied.push("reload"));
  notice.sync("playing");
  assert.equal(notice.reload(), false);
  assert.deepEqual(applied, []);
});

test("the reload button reloads once on the start screen", () => {
  const { applied, elements, notice } = page();
  notice.offer(() => applied.push("reload"));
  notice.sync("intro");
  notice.reload();
  notice.reload();
  assert.deepEqual(applied, ["reload"]);
  assert.equal(elements["update-reload"].disabled, true);
});

test("each return to the start screen asks for a new version", () => {
  const { notice } = page();
  const checks = [];
  notice.setCheck(() => checks.push(notice.state));
  for (const state of ["intro", "intro", "playing", "over", "intro"])
    notice.sync(state);
  assert.equal(checks.length, 2);
});
