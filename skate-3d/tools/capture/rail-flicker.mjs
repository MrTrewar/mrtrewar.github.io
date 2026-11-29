// Records consecutive frames on a rail section and measures how thick the glowing rails are
// in every screen column. Snapped rails keep one thickness in every frame; shimmering rails
// switch between two. node skate-3d/tools/capture/rail-flicker.mjs [--frames 120] [--size desk]
//   [--out <ordner>] (keeps the frames as PNG)
import { execFile } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { parseArgs, promisify } from "node:util";

import {
  VIEWPORTS,
  ensureServer,
  gameEntryPath,
  launchBrowser,
  newGamePage,
  GAME_URL,
} from "../browser/launch.mjs";
import { deterministicPage, installDriver } from "./page-scripts.mjs";

const run = promisify(execFile);
// Rail tone #ffd76a; the deck edge (#b6e36a) and the pale sun fail the red or blue test.
const isRail = (red, green, blue) => red > 220 && green > 180 && blue < 140;
// The rider, its sparks, the HUD and the touch buttons carry the same yellow, so only the band
// between them is measured (shares of the screen per reference size).
const BANDS = Object.freeze({
  desk: Object.freeze({ left: 0.42, top: 0.26, bottom: 0.94 }),
  land: Object.freeze({ left: 0.42, top: 0.36, bottom: 0.78 }),
  phone: Object.freeze({ left: 0.42, top: 0.3, bottom: 0.7 }),
});

async function railRuns(png, width, height, BAND) {
  const file = path.join(tmpdir(), `rail-flicker-${process.pid}.png`);
  await writeFile(file, png);
  const { stdout } = await run("magick", [file, "-depth", "8", "rgb:-"], {
    encoding: "buffer",
    maxBuffer: 64 * 1024 * 1024,
  });
  const runs = [];
  const top = Math.round(height * BAND.top);
  const bottom = Math.round(height * BAND.bottom);
  for (let x = Math.round(width * BAND.left); x < width; x++) {
    let length = 0;
    for (let y = top; y <= bottom; y++) {
      const index = (y * width + x) * 3;
      const rail =
        y < bottom &&
        isRail(stdout[index], stdout[index + 1], stdout[index + 2]);
      if (rail) length++;
      else if (length) {
        runs.push({ x, y: y - length, length });
        length = 0;
      }
    }
  }
  return runs;
}

async function main() {
  const { values } = parseArgs({
    options: {
      frames: { type: "string", default: "120" },
      size: { type: "string", default: "desk" },
      scale: { type: "string", default: "1" },
      seed: { type: "string", default: "3892833116" },
      out: { type: "string" },
    },
  });
  await ensureServer();
  const viewport = {
    ...VIEWPORTS[values.size],
    deviceScaleFactor: Number(values.scale),
  };
  const width = viewport.width * viewport.deviceScaleFactor;
  const height = viewport.height * viewport.deviceScaleFactor;
  if (values.out) await mkdir(values.out, { recursive: true });
  const browser = await launchBrowser();
  const histogram = {};
  const frames = [];
  try {
    const { page } = await newGamePage(browser, viewport, [
      [deterministicPage, 7],
    ]);
    await page.goto(`${GAME_URL}?v=capture&seed=${values.seed}`, {
      waitUntil: "networkidle",
    });
    await page.waitForSelector("#start:not([disabled])");
    await page.evaluate(installDriver, await gameEntryPath());
    await page.evaluate(() => window.advanceFrames(20));
    await page.click("#start");
    await page.evaluate(() => window.rideUntil("r.rail", 3600));
    for (let frame = 0; frame < Number(values.frames); frame++) {
      const png = await page.screenshot();
      if (values.out)
        await writeFile(
          path.join(values.out, `frame-${String(frame).padStart(3, "0")}.png`),
          png,
        );
      const runs = await railRuns(png, width, height, BANDS[values.size]);
      for (const { length } of runs)
        histogram[length] = (histogram[length] || 0) + 1;
      frames.push({ frame, columns: runs.length });
      await page.evaluate(() => window.rideUntil("false", 1));
    }
  } finally {
    await browser.close();
  }
  const total = Object.values(histogram).reduce((sum, count) => sum + count, 0);
  const [mode] = Object.entries(histogram).sort((a, b) => b[1] - a[1]);
  const report = {
    url: GAME_URL,
    size: values.size,
    scale: Number(values.scale),
    frames: frames.length,
    framesWithRails: frames.filter((entry) => entry.columns > 0).length,
    measuredColumns: total,
    thicknessHistogram: histogram,
    modeThickness: Number(mode?.[0]),
    offModeShare: total ? 1 - mode[1] / total : 0,
  };
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error}\n`);
  process.exit(1);
});
