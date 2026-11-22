// Gate-C evidence: screenshots of the juice (dust, PERFECT hit-stop with rising points, speed lines
// and board trail at Fire, blinking rail end, live trick points) and of the result card.
// node skate-3d/tools/capture/gate-c.mjs --out <ordner> [--size desk,land,phone] [--scale desk=2,land=3,phone=3]
// Deterministic like run.mjs (seeded Math.random, virtual clock, run seed 3892833116).
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";

import {
  GAME_URL,
  VIEWPORTS,
  ensureServer,
  gameEntryPath,
  launchBrowser,
  newGamePage,
} from "../browser/launch.mjs";
import { deterministicPage } from "./page-scripts.mjs";
import { installTrickBot } from "./trick-bot.mjs";

// Real device pixel ratios: a MacBook (2) and a current phone (3).
const DEFAULT_SCALES = "desk=2,land=3,phone=3";
// Each moment: condition on inspect(), frames to wait after it, and how far to search.
const MOMENTS = Object.freeze([
  ["live-punkte", "flip", "r.air && r.trick && r.air.time > .3", 0],
  [
    "landestaub",
    "flip",
    "r.time > 3 && r.support !== null && !r.rail && r.landingTime > 0 && r.landingTime < .02",
    3,
  ],
  [
    "fire-linien-spur",
    "flip",
    "r.flowStage === 2 && r.support !== null && !r.rail && r.particles > 12",
    0,
  ],
  ["rail-ende", "flip", "r.railEndMarker === true", 0],
  ["perfect-treffer-stopp", "grab", "r.hitStop > 0", 0],
  [
    "perfect-punkte",
    "grab",
    "r.floats > 0 && r.landing?.quality === 'perfect'",
    18,
  ],
]);
const SEARCH_FRAMES = 4800;

function readOptions() {
  const { values } = parseArgs({
    options: {
      out: { type: "string" },
      size: { type: "string", default: Object.keys(VIEWPORTS).join(",") },
      scale: { type: "string", default: DEFAULT_SCALES },
      seed: { type: "string", default: "7" },
      "run-seed": { type: "string", default: "3892833116" },
    },
  });
  if (!values.out) throw new Error("--out <ordner> fehlt");
  const scales = Object.fromEntries(
    values.scale.split(",").map((pair) => {
      const [size, scale] = pair.split("=");
      return [size.trim(), Number(scale)];
    }),
  );
  return {
    out: path.resolve(values.out),
    sizes: values.size.split(",").map((size) => size.trim()),
    scales,
    seed: Number(values.seed),
    runSeed: values["run-seed"],
  };
}

async function captureSize(browser, size, options, entryPath) {
  const scale = options.scales[size] || 1;
  const { context, page, errors } = await newGamePage(
    browser,
    { ...VIEWPORTS[size], deviceScaleFactor: scale },
    [[deterministicPage, options.seed]],
  );
  const notes = [];
  try {
    await page.goto(`${GAME_URL}?v=gate-c&seed=${options.runSeed}`, {
      waitUntil: "networkidle",
    });
    await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
    await page.evaluate(installTrickBot, entryPath);
    const shot = (name) =>
      page.screenshot({ path: path.join(options.out, `${size}-${name}.png`) });
    await page.evaluate(() => window.advanceFrames(20));
    await shot("start");
    await page.click("#start");
    for (const [name, style, condition, extra] of MOMENTS) {
      const result = await page.evaluate(
        ({ style, condition, frames, extra }) => {
          window.botStyle = style;
          return window.botUntil(condition, frames, extra);
        },
        { style, condition, frames: SEARCH_FRAMES, extra },
      );
      if (!result.reached) {
        notes.push(
          `${size} ${name}: nicht erreicht (${JSON.stringify(result)})`,
        );
        continue;
      }
      await shot(name);
    }
    await page.evaluate(() => window.crashNow());
    await shot("sturz");
    await page.evaluate(() => window.advanceFrames(30));
    await shot("ergebniskarte");
    return { size, scale, notes, errors };
  } finally {
    await context.close();
  }
}

async function main() {
  const options = readOptions();
  await ensureServer();
  await mkdir(options.out, { recursive: true });
  const entryPath = await gameEntryPath();
  const browser = await launchBrowser();
  const results = [];
  try {
    for (const size of options.sizes)
      results.push(await captureSize(browser, size, options, entryPath));
  } finally {
    await browser.close();
  }
  await writeFile(
    path.join(options.out, "gate-c-capture.json"),
    // Relative path: the file is committed as evidence.
    JSON.stringify(
      { ...options, out: path.relative(process.cwd(), options.out), results },
      null,
      2,
    ),
  );
  const problems = results.flatMap((result) => [
    ...result.notes,
    ...result.errors,
  ]);
  process.stdout.write(`Aufnahmen in ${options.out}\n`);
  if (problems.length) {
    process.stdout.write(`Hinweise:\n- ${problems.join("\n- ")}\n`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error}\n`);
  process.exit(1);
});
