import test from "node:test";
import assert from "node:assert/strict";

import { BUDGET, checkBudget, summarizeFrames } from "./perf/budget.mjs";

const frame = (draws, triangles, cpuMs) => ({ draws, triangles, cpuMs });

test("the frame summary reports median, p95 and maximum per counter", () => {
  const frames = Array.from({ length: 100 }, (_, index) =>
    frame(index + 1, (index + 1) * 10, 1),
  );
  const summary = summarizeFrames(frames);
  assert.equal(summary.draws.max, 100);
  assert.equal(summary.draws.p50, 50.5);
  assert.ok(summary.draws.p95 > 94 && summary.draws.p95 < 96);
  assert.equal(summary.triangles.max, 1000);
});

test("a run within every limit passes the budget", () => {
  const result = checkBudget({
    summary: summarizeFrames([frame(80, 50000, 10), frame(90, 60000, 15)]),
    shadersCompiledWhilePlaying: 0,
    heapGrowthMbPerMinute: 1,
    throttle: 4,
  });
  assert.equal(
    result.every((row) => row.ok),
    true,
  );
});

test("each exceeded limit is reported on its own row", () => {
  const result = checkBudget({
    summary: summarizeFrames([frame(264, 235000, 30)]),
    shadersCompiledWhilePlaying: 17,
    heapGrowthMbPerMinute: 3,
    throttle: 4,
  });
  assert.deepEqual(
    result
      .filter((row) => !row.ok)
      .map((row) => row.id)
      .sort(),
    ["drawCalls", "frameTime", "heapGrowth", "shaderCompiles", "triangles"],
  );
});

test("frame time is only judged under the throttle the budget is defined for", () => {
  const rows = checkBudget({
    summary: summarizeFrames([frame(10, 100, 40)]),
    shadersCompiledWhilePlaying: 0,
    heapGrowthMbPerMinute: 0,
    throttle: 1,
  });
  assert.equal(rows.find((row) => row.id === "frameTime").ok, null);
  assert.equal(BUDGET.cpuThrottle, 4);
});
