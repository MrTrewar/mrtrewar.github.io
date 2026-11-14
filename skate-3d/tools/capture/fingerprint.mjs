// Style fingerprint of all menu and game states over every media-query range of the stylesheet.
// node skate-3d/tools/capture/fingerprint.mjs --out <datei.json>
// node skate-3d/tools/capture/fingerprint.mjs --compare <vorher.json> <nachher.json>
import { readFile, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";

import {
  GAME_URL,
  ensureServer,
  gameEntryPath,
  launchBrowser,
  newGamePage,
} from "../browser/launch.mjs";
import { compareFingerprints } from "./fingerprint-compare.mjs";
import { collectFingerprint } from "./fingerprint-page.mjs";
import { deterministicPage, installDriver } from "./page-scripts.mjs";

// One viewport per media-query range used in the stylesheet.
const VIEWPORTS = Object.freeze({
  desk: { width: 1440, height: 900, touch: false },
  "desk-reduced": {
    width: 1440,
    height: 900,
    touch: false,
    reducedMotion: true,
  },
  "short-wide": { width: 1280, height: 640, touch: false },
  "mid-height": { width: 1024, height: 720, touch: false },
  land: { width: 844, height: 390, touch: true },
  phone: { width: 390, height: 844, touch: true },
  narrow: { width: 500, height: 800, touch: true },
  tiny: { width: 340, height: 640, touch: true },
});

const collect = (page) => page.evaluate(collectFingerprint);
const advance = (page, frames) =>
  page.evaluate((count) => window.advanceFrames(count), frames);

async function statesFor(page) {
  const states = {};
  await advance(page, 20);
  states.intro = await collect(page);
  await page.click("#help-toggle");
  states.help = await collect(page);
  await page.keyboard.press("Escape");
  await page.click("#start");
  await advance(page, 40);
  await page.evaluate(() => window.rideUntil("r.time > 3", 600));
  states.playing = await collect(page);
  await page.keyboard.press("p");
  states.paused = await collect(page);
  await page.keyboard.press("p");
  await page.evaluate(() => {
    window.releaseBot();
    for (
      let frame = 0;
      frame < 1800 && window.inspect().state !== "over";
      frame++
    )
      window.advanceFrames(1);
    window.advanceFrames(30);
  });
  states.end = await collect(page);
  await page.click("#open-entry");
  states.entry = await collect(page);
  return states;
}

async function record(outFile) {
  await ensureServer();
  const entryPath = await gameEntryPath();
  const browser = await launchBrowser();
  const result = {};
  try {
    for (const [name, viewport] of Object.entries(VIEWPORTS)) {
      const { context, page, errors } = await newGamePage(browser, viewport, [
        [deterministicPage, 7],
      ]);
      if (viewport.reducedMotion)
        await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`${GAME_URL}?v=fingerprint`, {
        waitUntil: "networkidle",
      });
      await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
      await page.evaluate(installDriver, entryPath);
      result[name] = await statesFor(page);
      if (errors.length)
        process.stderr.write(`${name}: ${errors.join("; ")}\n`);
      await context.close();
    }
  } finally {
    await browser.close();
  }
  await writeFile(outFile, JSON.stringify(result));
  process.stdout.write(
    `${Object.keys(result).length} Bildgrößen × ${Object.keys(Object.values(result)[0]).length} Zustände in ${outFile}\n`,
  );
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { out: { type: "string" }, compare: { type: "boolean" } },
  });
  if (values.compare) {
    const [before, after] = await Promise.all(
      positionals.map(async (file) => JSON.parse(await readFile(file, "utf8"))),
    );
    const differences = compareFingerprints(before, after);
    process.stdout.write(
      differences.length
        ? `${differences.join("\n")}\n`
        : "Keine Unterschiede.\n",
    );
    process.exitCode = differences.length ? 1 : 0;
    return;
  }
  if (!values.out)
    throw new Error(
      "--out <datei.json> oder --compare <vorher> <nachher> angeben",
    );
  await record(values.out);
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error}\n`);
  process.exit(2);
});
