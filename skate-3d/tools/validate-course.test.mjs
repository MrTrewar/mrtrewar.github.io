// The course checker (tools/lab/validate-course.mjs) over 200 seeds and six stages: every guarantee
// of spec 4.2 with the additions of gate C holds for the chunk course of phase 5.
import assert from "node:assert/strict";
import test from "node:test";

import { GUARANTEES, validateCourses } from "./lab/validate-course.mjs";

test("200 seeds × 6 stages keep every course guarantee", () => {
  const result = validateCourses({ seeds: 200, stages: 6 });
  assert.deepEqual(result.failures, []);
  const [low, high] = GUARANTEES.share;
  assert.ok(result.share >= low && result.share <= high, String(result.share));
  assert.ok(result.metrics.minJumpWindowMs >= GUARANTEES.windowMs);
  assert.ok(result.jumps > 10000, String(result.jumps));
});
