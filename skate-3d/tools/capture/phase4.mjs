// Phase-4 evidence: one screenshot per display state (start, run, flight, grind, push cue, angel,
// result card) and size, plus the boxes of the rider and of every visible HUD element.
// node skate-3d/tools/capture/phase4.mjs --out <ordner> [--size desk,land,phone,small]
//   [--scale desk=1,land=3,phone=3,small=2] [--prefix nachher]
// Deterministic like gate-c.mjs: seeded Math.random, virtual clock, run seed 3892833116.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";

import {
  GAME_URL,
  VIEWPORTS,
  ensureServer,
  launchBrowser,
  newGamePage,
} from "../browser/launch.mjs";
import { installPhase4Bot } from "./phase4-bot.mjs";
import { deterministicPage } from "./page-scripts.mjs";

const SIZES = Object.freeze({
  ...VIEWPORTS,
  small: Object.freeze({ width: 320, height: 568, touch: true }),
});
// Conditions on inspectGame(); `cue` is the push or brake hint of the course driver.
const STEPS = Object.freeze([
  ["start", "r.time > 0.6", 0],
  ["run", "r.time > 5 && r.support !== null && r.landingTime > 0.4", 0],
  ["flight", "r.air && r.trick && r.jumpTime > 0.32 && r.jumpTime < 0.5", 0],
  ["push", "window.botCue() === 'push'", 6],
  ["grind", "r.rail && r.particles > 8", 0],
]);

function readOptions() {
  const { values } = parseArgs({
    options: {
      out: { type: "string" },
      size: { type: "string", default: "desk,land,phone" },
      scale: { type: "string", default: "desk=1,land=3,phone=3,small=2" },
      prefix: { type: "string", default: "" },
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
    prefix: values.prefix ? `${values.prefix}-` : "",
    runSeed: values["run-seed"],
  };
}

async function captureSize(browser, size, options) {
  const viewport = {
    ...SIZES[size],
    deviceScaleFactor: options.scales[size] || 1,
  };
  const { context, page, errors } = await newGamePage(browser, viewport, [
    [deterministicPage, 7],
  ]);
  await page.goto(`${GAME_URL}?seed=${options.runSeed}`, {
    waitUntil: "networkidle",
  });
  await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
  await page.evaluate(installPhase4Bot);
  await page.evaluate(() => window.advanceFrames(10));
  const facts = [];
  const shot = async (state) => {
    const file = `${options.prefix}${size}-${state}.png`;
    await page.screenshot({ path: path.join(options.out, file) });
    facts.push({
      state,
      file,
      ...(await page.evaluate(() => window.layoutFacts())),
    });
  };
  await shot("intro");
  await page.click("#start");
  for (const [state, condition, extra] of STEPS) {
    const result = await page.evaluate(
      ({ condition, extra }) => window.botUntil(condition, 60 * 90, extra),
      { condition, extra },
    );
    if (result.reached) await shot(state);
    else facts.push({ state, missing: result });
  }
  await page.evaluate(() => window.crashSoon());
  const angel = await page.evaluate(() =>
    window.advanceUntil("r.state === 'angel'", 600, 240),
  );
  if (angel.reached) await shot("angel");
  await page.evaluate(() =>
    window.advanceUntil("r.state === 'over'", 60 * 120, 30),
  );
  await shot("card");
  await context.close();
  return { size, facts, errors };
}

const options = readOptions();
await ensureServer();
await mkdir(options.out, { recursive: true });
const browser = await launchBrowser();
const reports = [];
try {
  for (const size of options.sizes) {
    const report = await captureSize(browser, size, options);
    reports.push(report);
    const missing = report.facts
      .filter((fact) => fact.missing)
      .map((fact) => fact.state);
    process.stdout.write(
      `${size}: ${report.facts.length} Zustände, fehlend: ${missing.join(", ") || "keine"}, Fehler: ${report.errors.length}\n`,
    );
  }
} finally {
  await browser.close();
}
await writeFile(
  path.join(options.out, `${options.prefix}layout.json`),
  `${JSON.stringify(reports, null, 1)}\n`,
);
