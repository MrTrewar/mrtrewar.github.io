// Phase 7 part 1 evidence: missions before the run, "MISSION ERFÜLLT" in the run, the card with
// the missions and the note after TEILEN, the daily line with its countdown, and a second daily
// attempt with the ghost of the first ahead (the rider brakes for 0.75 s at the start, so the two
// do not cover each other). Deterministic like the other captures; angel off.
// node skate-3d/tools/capture/phase7.mjs --out <dir> [--size desk,land,phone]
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";

import {
  GAME_URL,
  VIEWPORTS,
  ensureServer,
  launchBrowser,
  newGamePage,
} from "../browser/launch.mjs";
import { deterministicPage } from "./page-scripts.mjs";
import { installPhase4Bot } from "./phase4-bot.mjs";

const RUN_SEED = "3892833116";
const BRAKE_FRAMES = 45;

const until = (page, condition, frames) =>
  page.evaluate(({ condition, frames }) => window.botUntil(condition, frames), {
    condition,
    frames,
  });

async function toCard(page) {
  await page.evaluate(() => {
    window.crashSoon();
    window.advanceUntil("r.state === 'over'", 60 * 60, 30);
  });
  // crashSoon() leaves the bot without jumps; the next run gets a fresh one.
  await page.evaluate(installPhase4Bot);
}

async function freeRun(page, shot) {
  await shot("missionen");
  await page.click("#start");
  await until(
    page,
    "!document.getElementById('mission-toast').hidden",
    60 * 90,
  );
  await shot("hinweis");
  await toCard(page);
  await shot("karte");
  await page.evaluate(() =>
    Object.defineProperty(navigator, "share", {
      value: async () => undefined,
      configurable: true,
    }),
  );
  await page.click("#share");
  await page.waitForSelector("#share-status[data-route]");
  await shot("karte-geteilt");
}

async function dailyRuns(page, shot) {
  await page.click("#back-menu");
  await page.click('[data-mode="daily"]');
  await page.evaluate(() => window.advanceFrames(2));
  await shot("tagesline");
  await page.click("#start");
  await until(page, "r.distance > 240", 60 * 60);
  await toCard(page);
  await page.click("#retry");
  await page.evaluate((frames) => {
    window.dispatchEvent(new KeyboardEvent("keydown", { code: "ArrowLeft" }));
    window.advanceFrames(frames);
    window.dispatchEvent(new KeyboardEvent("keyup", { code: "ArrowLeft" }));
  }, BRAKE_FRAMES);
  const reached = await until(
    page,
    "r.ghostVisible && r.ghost.distance - r.distance > 4 && r.support !== null",
    60 * 20,
  );
  await shot("ghost");
  return reached;
}

async function captureSize(browser, size, out) {
  const { context, page, errors } = await newGamePage(
    browser,
    VIEWPORTS[size],
    [[deterministicPage, 7]],
  );
  await page.goto(`${GAME_URL}?seed=${RUN_SEED}&angel=off`, {
    waitUntil: "networkidle",
  });
  await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
  await page.evaluate(installPhase4Bot);
  await page.evaluate(() => window.advanceFrames(10));
  const shot = (name) =>
    page.screenshot({ path: join(out, `${name}-${size}.png`) });
  await freeRun(page, shot);
  const ghost = await dailyRuns(page, shot);
  await context.close();
  return { size, ghost, errors };
}

const { values } = parseArgs({
  options: {
    out: { type: "string" },
    size: { type: "string", default: "desk,land,phone" },
  },
});
if (!values.out) throw new Error("--out <dir> fehlt");
await mkdir(values.out, { recursive: true });
await ensureServer();
const browser = await launchBrowser();
try {
  for (const size of values.size.split(",")) {
    const result = await captureSize(browser, size, values.out);
    process.stdout.write(
      `${size}: Ghost vorn ${result.ghost.reached ? "ja" : "nein"}${result.errors.length ? `, Fehler: ${result.errors.join("; ")}` : ""}\n`,
    );
  }
} finally {
  await browser.close();
}
