// Input log (sim/replay.mjs): same seed and same log give the same state, and the state code
// uses only basic arithmetic and Math.sqrt, so the replay holds in every browser.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";

import {
  isValidLog,
  playReplay,
  stateDigest,
} from "../sim/replay.mjs";
import { recordBotRun } from "./replay-bot.mjs";

test("the same seed and the same log give the same end state", () => {
  for (const seed of [1, 77, 3892833116]) {
    const { run, log } = recordBotRun(seed, 60 * 40);
    assert.ok(log.length > 20);
    assert.ok(isValidLog(log));
    const replayed = playReplay(seed, log, run.ticks);
    assert.deepEqual(stateDigest(replayed), stateDigest(run));
    assert.deepEqual(
      stateDigest(playReplay(seed, log, run.ticks)),
      stateDigest(replayed),
    );
  }
});

test("the log does not depend on how actions are grouped between ticks", () => {
  const seed = 1234;
  const { run, log } = recordBotRun(seed, 60 * 20);
  const doubled = log.flatMap((entry) => [entry, entry]);
  assert.deepEqual(
    stateDigest(playReplay(seed, doubled, run.ticks)),
    stateDigest(run),
  );
});

test("invalid logs are rejected", () => {
  assert.equal(isValidLog([[0, 9, 1]]), false);
  assert.equal(
    isValidLog([
      [5, 0, 1],
      [4, 0, 0],
    ]),
    false,
  );
  assert.equal(isValidLog([[0, 0, 2]]), false);
  assert.equal(isValidLog("x"), false);
  assert.equal(
    isValidLog([
      [0, 0, 1],
      [0, 0, 0],
    ]),
    true,
  );
});

// Phase 5: also the chunk library in sim/chunks/ (the course is state too).
test("state code in sim/ and sim/chunks/ uses only basic arithmetic and Math.sqrt", () => {
  const folder = new URL("../sim/", import.meta.url);
  const forbidden =
    /Math\.(sin|cos|tan|asin|acos|atan2?|exp|expm1|pow|log\w*|hypot|cbrt|random|fround|sinh|cosh|tanh)\b|\*\*/;
  const files = readdirSync(folder, { recursive: true }).filter((name) =>
    name.endsWith(".mjs"),
  );
  assert.ok(files.some((name) => name.startsWith("chunks")), "sim/chunks/ is checked");
  for (const file of files) {
    const source = readFileSync(new URL(file, folder), "utf8").replace(
      /\/\/.*$/gm,
      "",
    );
    assert.equal(
      forbidden.test(source),
      false,
      `${file}: ${source.match(forbidden)?.[0]}`,
    );
  }
});
