// Sharing a run (spec 12, meta/share.mjs): the text line with day, distance, stage, best combo and
// the link; the texts of the image card; the chain file → text → clipboard against stand-ins for
// navigator.share, navigator.canShare and the clipboard.
import assert from "node:assert/strict";
import test from "node:test";

import {
  SHARE_URL,
  cardTexts,
  shareFileName,
  shareRun,
  shareSummary,
  shareText,
} from "../meta/share.mjs";

const DAILY = Object.freeze({
  daily: true,
  day: "2026-11-28",
  distance: 1234.9,
  stage: 3,
  combo: { points: 1259, links: 3 },
  score: 6229,
});
const PAYLOAD = Object.freeze({
  text: "JUNGLE RIDE",
  title: "Jungle Ride",
  file: { name: "card.png" },
});

// A navigator with the given abilities; `calls` lists every use in order.
function browser({ share, canShare, clipboard } = {}) {
  const calls = [];
  const api = {};
  if (share)
    api.share = async (data) => {
      calls.push(["share", data.files ? "file" : "text"]);
      return share(data);
    };
  if (canShare) api.canShare = (data) => canShare(data);
  if (clipboard)
    api.clipboard = {
      writeText: async (text) => {
        calls.push(["clipboard", text]);
        return clipboard(text);
      },
    };
  return { api, calls };
}
const fail = (name) => () => {
  const error = new Error(name);
  error.name = name;
  throw error;
};
const ok = () => undefined;

test("the text line names the daily line with its day, distance, stage and best combo", () => {
  assert.equal(
    shareText(shareSummary(DAILY)).split("\n")[0],
    "JUNGLE RIDE · Tagesline 2026-11-28 · 1234 m · Etappe 3 · beste Combo 1259 ×3",
  );
});

test("the text line ends with the public address of the game", () => {
  assert.equal(SHARE_URL, "https://wiegero.com/skate-3d/");
  assert.equal(shareText(shareSummary(DAILY)).split("\n")[1], SHARE_URL);
});

test("a free run is shared as an endless run of its day", () => {
  const text = shareText(shareSummary({ ...DAILY, daily: false }));
  assert.match(text, /^JUNGLE RIDE · Endlos 2026-11-28 · /);
});

test("a run without a banked combo says so", () => {
  const text = shareText(shareSummary({ ...DAILY, combo: null }));
  assert.match(text, /beste Combo keine\n/);
});

test("broken numbers are shown as zero and a broken day is left out", () => {
  const summary = shareSummary({
    daily: true,
    day: "<b>",
    distance: Number.NaN,
    stage: -4,
    combo: { points: "x", links: Infinity },
    score: -1,
  });
  assert.deepEqual(
    {
      day: summary.day,
      distance: summary.distance,
      stage: summary.stage,
      score: summary.score,
    },
    { day: "", distance: 0, stage: 1, score: 0 },
  );
  assert.equal(summary.combo, null);
});

test("the image card carries the run and the address, and nothing about the player", () => {
  const card = cardTexts(shareSummary({ ...DAILY, name: "Gero" }));
  assert.deepEqual(card, {
    brand: "JUNGLE RIDE",
    eyebrow: "TAGESLINE 2026-11-28",
    distance: "1234 M",
    facts: ["ETAPPE 3", "BESTE COMBO 1259 ×3", "PUNKTE 6229"],
    address: "wiegero.com/skate-3d",
  });
  assert.equal(JSON.stringify(card).includes("Gero"), false);
});

test("the image file is named after the day", () => {
  assert.equal(
    shareFileName(shareSummary(DAILY)),
    "jungle-ride-2026-11-28.png",
  );
});

test("a browser that can share the image shares the file", async () => {
  const { api, calls } = browser({
    share: ok,
    canShare: () => true,
    clipboard: ok,
  });
  assert.equal(await shareRun(api, PAYLOAD), "file");
  assert.deepEqual(calls, [["share", "file"]]);
});

test("a browser that cannot share files shares the text", async () => {
  const { api, calls } = browser({
    share: ok,
    canShare: () => false,
    clipboard: ok,
  });
  assert.equal(await shareRun(api, PAYLOAD), "text");
  assert.deepEqual(calls, [["share", "text"]]);
});

test("without canShare the file is not tried and the text is shared", async () => {
  const { api, calls } = browser({ share: ok, clipboard: ok });
  assert.equal(await shareRun(api, PAYLOAD), "text");
  assert.deepEqual(calls, [["share", "text"]]);
});

test("without an image the text is shared", async () => {
  const { api, calls } = browser({
    share: ok,
    canShare: () => true,
    clipboard: ok,
  });
  assert.equal(await shareRun(api, { ...PAYLOAD, file: null }), "text");
  assert.deepEqual(calls, [["share", "text"]]);
});

test("a refused file share falls back to the text", async () => {
  const { api, calls } = browser({
    share: (data) => (data.files ? fail("NotAllowedError")() : undefined),
    canShare: () => true,
    clipboard: ok,
  });
  assert.equal(await shareRun(api, PAYLOAD), "text");
  assert.deepEqual(calls, [
    ["share", "file"],
    ["share", "text"],
  ]);
});

test("a browser without Web Share copies text and link to the clipboard", async () => {
  const { api, calls } = browser({ clipboard: ok });
  assert.equal(await shareRun(api, PAYLOAD), "clipboard");
  assert.deepEqual(calls, [["clipboard", "JUNGLE RIDE"]]);
});

test("when both shares are refused the clipboard takes over", async () => {
  const { api, calls } = browser({
    share: fail("NotAllowedError"),
    canShare: () => true,
    clipboard: ok,
  });
  assert.equal(await shareRun(api, PAYLOAD), "clipboard");
  assert.deepEqual(
    calls.map(([kind]) => kind),
    ["share", "share", "clipboard"],
  );
});

test("a cancelled share dialog is not followed by another way", async () => {
  const { api, calls } = browser({
    share: fail("AbortError"),
    canShare: () => true,
    clipboard: ok,
  });
  assert.equal(await shareRun(api, PAYLOAD), "cancelled");
  assert.deepEqual(calls, [["share", "file"]]);
});

test("a refused clipboard ends the chain without an error", async () => {
  const { api } = browser({ clipboard: fail("NotAllowedError") });
  assert.equal(await shareRun(api, PAYLOAD), "failed");
});

test("a browser with none of the three ways reports that sharing failed", async () => {
  assert.equal(await shareRun({}, PAYLOAD), "failed");
  assert.equal(await shareRun(undefined, PAYLOAD), "failed");
});

test("a canShare that throws counts as no file sharing", async () => {
  const { api } = browser({
    share: ok,
    canShare: fail("TypeError"),
    clipboard: ok,
  });
  assert.equal(await shareRun(api, PAYLOAD), "text");
});
