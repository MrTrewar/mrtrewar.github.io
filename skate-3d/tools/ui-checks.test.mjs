// Acceptance rules of the phase-4 UI audit (tools/ui/audit.mjs).
import assert from "node:assert/strict";
import test from "node:test";

import { contrast, parseColor } from "./ui/pixels.mjs";
import {
  coverIssues,
  gap,
  noticeIssues,
  textIssues,
  touchIssues,
} from "./ui/checks.mjs";

test("touch buttons need 64 px, the jump 96 px and 12 px between them", () => {
  const ok = [
    { key: "left", box: [28, 300, 100, 372] },
    { key: "right", box: [112, 300, 184, 372] },
    { key: "jump", box: [700, 276, 796, 372] },
  ];
  assert.deepEqual(touchIssues(ok), []);
  const tight = [
    { key: "left", box: [28, 300, 100, 372] },
    { key: "right", box: [108, 300, 170, 372] },
  ];
  assert.equal(touchIssues(tight).length, 2);
  assert.equal(gap([0, 0, 10, 10], [22, 0, 30, 10]), 12);
});

test("a panel over the rider or in the course ahead is reported, one behind him is not", () => {
  const facts = {
    viewport: [844, 390],
    rider: [200, 150, 252, 226],
    panels: [
      { selector: "#score", id: "", box: [16, 20, 180, 60] },
      { selector: "#badge", id: "", box: [210, 120, 260, 160] },
      { selector: "#float", id: "", box: [300, 160, 380, 200] },
    ],
  };
  assert.deepEqual(coverIssues(facts), [
    "#badge über der Figur",
    "#float vor der Figur",
  ]);
});

test("text below 12 px or below 4.5:1 fails; disabled buttons are exempt from contrast", () => {
  const texts = [
    { key: "a", text: "A", fontSize: 12, contrast: 7, disabled: false },
    { key: "b", text: "B", fontSize: 11, contrast: 7, disabled: false },
    { key: "c", text: "C", fontSize: 14, contrast: 3, disabled: false },
    { key: "d", text: "D", fontSize: 14, contrast: 3, disabled: true },
  ];
  assert.equal(textIssues(texts).length, 2);
});

test("contrast follows WCAG and colours parse from computed styles", () => {
  assert.equal(Math.round(contrast([0, 0, 0], [255, 255, 255])), 21);
  assert.deepEqual(parseColor("rgba(10, 20, 30, 0.5)"), {
    rgb: [10, 20, 30],
    alpha: 0.5,
  });
});

test("the update note may not lie over another text or control, its own parts are fine", () => {
  const facts = {
    notice: [200, 300, 400, 340],
    texts: [
      {
        key: "#update-notice strong",
        rects: [{ x: 210, y: 305, w: 80, h: 14 }],
      },
      { key: "#end p.share-status", rects: [{ x: 150, y: 310, w: 80, h: 14 }] },
      { key: "#intro h1", rects: [{ x: 10, y: 10, w: 80, h: 30 }] },
    ],
    controls: [
      { key: "#update-reload", box: [320, 304, 396, 336] },
      { key: "#retry", box: [100, 330, 210, 370] },
    ],
  };
  assert.deepEqual(noticeIssues(facts), [
    "Hinweis verdeckt #end p.share-status",
    "Hinweis verdeckt #retry",
  ]);
  assert.deepEqual(noticeIssues({ ...facts, notice: null }), []);
});
