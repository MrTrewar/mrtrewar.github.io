import test from "node:test";
import assert from "node:assert/strict";

import { TARGETS, evaluateTarget, formatMetric } from "./lab/targets.mjs";

test("a lower bound is met at or above the bound and missed below it", () => {
  const target = { goal: { min: 120 }, unit: "s" };
  assert.equal(evaluateTarget(target, 120), "erreicht");
  assert.equal(evaluateTarget(target, 119.9), "verfehlt");
});

test("a range is met only between both bounds", () => {
  const target = { goal: { min: 0.4, max: 0.5 }, unit: "%" };
  assert.equal(evaluateTarget(target, 0.45), "erreicht");
  assert.equal(evaluateTarget(target, 0.62), "verfehlt");
  assert.equal(evaluateTarget(target, 0.39), "verfehlt");
});

test("a missing measurement is reported as not measured instead of failing", () => {
  const target = { goal: { max: 0 }, unit: "%" };
  assert.equal(evaluateTarget(target, undefined), "nicht gemessen");
  assert.equal(evaluateTarget(target, Number.NaN), "nicht gemessen");
});

// Gate C (2026-11-22): section 11 grew from 9 to 13 key figures (jump-only bot, input share,
// tempo without tricks, push arrows in view). Second showing of gate C: 16 with the free movement
// in the frame (reaction time with a goal; path per second and preview loss only documented, the
// only rows without a goal). Phase 5 part 2: 17 with SPECIAL per stage of the σ 120 trick bots.
test("the target list covers every key figure of section 11 of the spec exactly once", () => {
  assert.equal(TARGETS.length, 17);
  assert.equal(
    new Set(TARGETS.map((target) => target.metric)).size,
    TARGETS.length,
  );
  for (const target of TARGETS) {
    assert.ok(target.label && target.today && target.unit, target.metric);
    assert.ok(
      target.documented || "min" in target.goal || "max" in target.goal,
      target.metric,
    );
  }
});

test("metrics are formatted in German notation with their unit", () => {
  assert.equal(formatMetric({ unit: "%" }, 0.2933), "29,3 %");
  assert.equal(formatMetric({ unit: "s" }, 0.45), "0,45 s");
  assert.equal(formatMetric({ unit: "ms" }, 350), "350 ms");
  assert.equal(formatMetric({ unit: "s" }, undefined), "–");
});
