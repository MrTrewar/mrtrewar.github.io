// Scroll remainder check (plan, phase 2): the world is drawn at the snapped scroll and the
// composite pass moves the play layer by the rest, while the rider sprite stays on whole game
// pixels. Over N frames this tool measures, straight from the canvas, how far the play layer
// moved in device pixels and compares it with the exact scroll and with snapping alone.
// node skate-3d/tools/capture/scroll-steps.mjs [--frames 120] [--size desk] [--out <file.json>]
import { writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";

import {
  GAME_URL,
  VIEWPORTS,
  ensureServer,
  gameEntryPath,
  launchBrowser,
  newGamePage,
} from "../browser/launch.mjs";
import { deterministicPage, installDriver } from "./page-scripts.mjs";

// Rows of the canvas that hold the course (share of the height, from the top). Only play-layer
// tones count: rail yellow and the deck's green top and tan side (blue < 125, red and green
// > 150). Sky bands and the parallax silhouettes fail that test, so they cannot pull the match.
const STRIP = Object.freeze({ top: 0.3, bottom: 0.95 });
const MAX_SHIFT = 72;

// Runs inside the page: one frame, then per canvas column the number of play-layer pixels in the
// strip. A column profile ignores vertical camera moves and is cheap to align.
function measureFrame({ strip }) {
  window.rideUntil("false", 1);
  const gl = document.querySelector("#world").getContext("webgl2");
  const width = gl.drawingBufferWidth;
  const height = gl.drawingBufferHeight;
  const top = Math.round(height * strip.top);
  const rows = Math.round(height * strip.bottom) - top;
  const pixels = new Uint8Array(width * rows * 4);
  gl.readPixels(0, height - top - rows, width, rows, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  const profile = new Array(width).fill(0);
  for (let index = 0; index < pixels.length; index += 4) {
    const [red, green, blue] = pixels.subarray(index, index + 3);
    if (red > 150 && green > 150 && blue < 125) profile[(index / 4) % width]++;
  }
  const run = window.inspect();
  return { profile, distance: run.distance, x: run.x };
}

// Shift s (device px) for which the new profile matches the old one moved left by s.
function bestShift(before, after) {
  let best = { shift: 0, error: Infinity };
  for (let shift = -8; shift <= MAX_SHIFT; shift++) {
    let error = 0;
    let count = 0;
    for (let x = Math.max(0, -shift); x < after.length - Math.max(0, shift); x++) {
      error += Math.abs(after[x] - before[x + shift]);
      count++;
    }
    if (error / count < best.error) best = { shift, error: error / count };
  }
  return best;
}

const histogram = (values) =>
  values.reduce((counts, value) => {
    counts[value] = (counts[value] || 0) + 1;
    return counts;
  }, {});

async function main() {
  const { values } = parseArgs({
    options: {
      frames: { type: "string", default: "120" },
      size: { type: "string", default: "desk" },
      seed: { type: "string", default: "3892833116" },
      out: { type: "string" },
    },
  });
  await ensureServer();
  const browser = await launchBrowser();
  const samples = [];
  let grid = null;
  try {
    const { page } = await newGamePage(browser, VIEWPORTS[values.size], [
      [deterministicPage, 7],
    ]);
    await page.goto(`${GAME_URL}?v=capture&seed=${values.seed}&backdrop=off`, {
      waitUntil: "networkidle",
    });
    await page.waitForSelector("#start:not([disabled])");
    await page.evaluate(installDriver, await gameEntryPath());
    await page.evaluate(() => window.advanceFrames(20));
    await page.click("#start");
    await page.evaluate(() => window.rideUntil("r.distance > 6", 3600));
    grid = await page.evaluate(() => window.inspect().grid);
    for (let frame = 0; frame <= Number(values.frames); frame++) {
      const sample = await page.evaluate(measureFrame, { strip: STRIP });
      const rider = await page.evaluate(async () => {
        const { view } = await import("/skate-3d/render/scene.mjs");
        return view.post.material.uniforms.riderOrigin.value.toArray();
      });
      samples.push({ ...sample, rider });
    }
  } finally {
    await browser.close();
  }
  const scale = grid.scale;
  const steps = [];
  for (let index = 1; index < samples.length; index++) {
    const [before, after] = [samples[index - 1], samples[index]];
    const measured = bestShift(before.profile, after.profile);
    const exact = (after.distance - before.distance) * 16 * scale;
    const snapped =
      (Math.round(after.distance * 16) - Math.round(before.distance * 16)) *
      scale;
    steps.push({
      measured: measured.shift,
      exact: Number(exact.toFixed(2)),
      snapped,
      riderMoved: after.rider[0] - before.rider[0],
      riderMovedY: after.rider[1] - before.rider[1],
      steered: Math.abs(after.x - before.x) > 1e-6,
    });
  }
  const steady = steps.filter((step) => !step.steered);
  const deviation = steps.map((step) => Math.abs(step.measured - step.exact));
  const report = {
    url: GAME_URL,
    size: values.size,
    pixelScale: scale,
    frames: steps.length,
    measuredStepHistogram: histogram(steps.map((step) => step.measured)),
    snappedOnlyStepHistogram: histogram(steps.map((step) => step.snapped)),
    maxDeviationFromExactScroll: Number(Math.max(...deviation).toFixed(2)),
    framesOffByMoreThanOneDevicePixel: deviation.filter((value) => value > 1)
      .length,
    riderHorizontalMovesWithoutSteering: steady.filter(
      (step) => step.riderMoved !== 0,
    ).length,
    framesWithoutSteering: steady.length,
    steps,
  };
  const text = `${JSON.stringify(report, null, 2)}\n`;
  if (values.out) await writeFile(values.out, text);
  const { steps: _steps, ...summary } = report;
  process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`);
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error}\n`);
  process.exit(1);
});
