// Render budget from section 7 of the relaunch spec.
export const BUDGET = Object.freeze({
  drawCalls: 90,
  triangles: 60000,
  shaderCompilesWhilePlaying: 0,
  frameTimeP95Ms: 20,
  cpuThrottle: 4,
  heapGrowthMbPerMinute: 2,
});

function quantile(values, fraction) {
  if (!values.length) return NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const position = (sorted.length - 1) * fraction;
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (position - lower);
}

const describe = (values) => ({
  p50: quantile(values, 0.5),
  p95: quantile(values, 0.95),
  max: Math.max(...values),
});

export function summarizeFrames(frames) {
  return {
    frames: frames.length,
    draws: describe(frames.map((frame) => frame.draws)),
    triangles: describe(frames.map((frame) => frame.triangles)),
    cpuMs: describe(frames.map((frame) => frame.cpuMs)),
  };
}

// Draw calls and triangles are judged by their maximum: every frame has to fit.
export function checkBudget({
  summary,
  shadersCompiledWhilePlaying,
  heapGrowthMbPerMinute,
  throttle,
}) {
  const throttled = throttle === BUDGET.cpuThrottle;
  return [
    {
      id: "drawCalls",
      label: "Draw-Calls pro Bild (Maximum)",
      value: summary.draws.max,
      limit: BUDGET.drawCalls,
      ok: summary.draws.max <= BUDGET.drawCalls,
    },
    {
      id: "triangles",
      label: "Dreiecke pro Bild (Maximum)",
      value: summary.triangles.max,
      limit: BUDGET.triangles,
      ok: summary.triangles.max <= BUDGET.triangles,
    },
    {
      id: "shaderCompiles",
      label: "Shader-Programme im Spiel gelinkt",
      value: shadersCompiledWhilePlaying,
      limit: BUDGET.shaderCompilesWhilePlaying,
      ok: shadersCompiledWhilePlaying <= BUDGET.shaderCompilesWhilePlaying,
    },
    {
      id: "frameTime",
      label: `CPU-Zeit pro Bild p95 (ms, Drosselung ×${BUDGET.cpuThrottle})`,
      value: summary.cpuMs.p95,
      limit: BUDGET.frameTimeP95Ms,
      ok: throttled ? summary.cpuMs.p95 < BUDGET.frameTimeP95Ms : null,
    },
    {
      id: "heapGrowth",
      label: "JS-Speicherzuwachs (MB pro Spielminute, zweiter Lauf)",
      value: heapGrowthMbPerMinute,
      limit: BUDGET.heapGrowthMbPerMinute,
      ok: heapGrowthMbPerMinute < BUDGET.heapGrowthMbPerMinute,
    },
  ];
}
