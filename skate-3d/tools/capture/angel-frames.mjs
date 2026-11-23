// Gate-E evidence for the angel section (spec 16): a frame strip of the transition from the
// crash to the shooter, shooter frames while the dodging bot flies (keys like a player), and the
// result card with the summed score, per size.
// node skate-3d/tools/capture/angel-frames.mjs --out <ordner> [--size desk,land,phone] [--shots 4,15,30]
//   [--world neon|dunes]  (falls in that world, so the angel meets its enemies; file names get it)
// Deterministic like gate-c.mjs (seeded Math.random, virtual clock, run seed 3892833116).
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { execFileSync } from "node:child_process";

import {
  GAME_URL,
  VIEWPORTS,
  ensureServer,
  launchBrowser,
  newGamePage,
} from "../browser/launch.mjs";
import { installFlyBot } from "./angel-fly-bot.mjs";
import { deterministicPage } from "./page-scripts.mjs";

const SCALES = Object.freeze({ desk: 1, land: 3, phone: 3 });
const TRANSITION_TIMES = Object.freeze([
  0.2, 0.75, 1.1, 1.45, 1.75, 1.9, 2.05, 2.3,
]);

function readOptions() {
  const { values } = parseArgs({
    options: {
      out: { type: "string" },
      size: { type: "string", default: "desk,land,phone" },
      shots: { type: "string", default: "4,15,30" },
      "run-seed": { type: "string", default: "3892833116" },
      world: { type: "string", default: "" },
    },
  });
  if (!values.out) throw new Error("--out <ordner> fehlt");
  return {
    out: path.resolve(values.out),
    sizes: values.size.split(",").map((size) => size.trim()),
    shots: values.shots.split(",").map(Number),
    runSeed: values["run-seed"],
    world: values.world,
  };
}

async function captureSize(browser, size, options) {
  const viewport = { ...VIEWPORTS[size], deviceScaleFactor: SCALES[size] };
  const { context, page, errors } = await newGamePage(browser, viewport, [
    [deterministicPage, 7],
  ]);
  const world = options.world ? `&world=${options.world}` : "";
  await page.goto(`${GAME_URL}?seed=${options.runSeed}${world}`, {
    waitUntil: "networkidle",
  });
  await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
  await page.evaluate(installFlyBot);
  await page.evaluate(() => window.advanceFrames(10));
  await page.click("#start");
  await page.evaluate(() => {
    for (
      let frame = 0;
      frame < 3000 && window.inspect().state === "playing";
      frame++
    )
      window.advanceFrames(1);
  });
  const frames = [];
  let elapsed = 0;
  for (const time of TRANSITION_TIMES) {
    const count = Math.round((time - elapsed) * 60);
    elapsed += count / 60;
    await page.evaluate((n) => window.advanceFrames(n), count);
    const file = path.join(
      options.out,
      `uebergang-${size}-${String(time).replace(".", "_")}s.png`,
    );
    await page.screenshot({ path: file });
    frames.push(file);
  }
  const strip = path.join(options.out, `uebergang-${size}.png`);
  execFileSync("magick", [
    ...frames,
    "-resize",
    size === "phone" ? "50%" : "40%",
    "+append",
    strip,
  ]);
  let flown = 0;
  for (const second of options.shots) {
    const state = await page.evaluate(
      (n) => window.flyBot(n),
      Math.round((second - flown) * 60),
    );
    flown = second;
    if (state !== "angel") break;
    await page.screenshot({
      path: path.join(options.out, `shooter-${options.world || "jungle"}-${size}-${second}s.png`),
    });
  }
  // Let the angel be hit: no more dodging.
  await page.evaluate(() => {
    for (
      let frame = 0;
      frame < 60 * 120 && window.inspect().state !== "over";
      frame++
    )
      window.advanceFrames(1);
    window.advanceFrames(20);
  });
  await page.screenshot({ path: path.join(options.out, `karte-${size}.png`) });
  const result = await page.evaluate(() => window.inspect().finalResult);
  await context.close();
  return { size, result, errors };
}

const options = readOptions();
await ensureServer();
await mkdir(options.out, { recursive: true });
const browser = await launchBrowser();
try {
  for (const size of options.sizes) {
    const report = await captureSize(browser, size, options);
    process.stdout.write(`${JSON.stringify(report)}\n`);
  }
} finally {
  await browser.close();
}
