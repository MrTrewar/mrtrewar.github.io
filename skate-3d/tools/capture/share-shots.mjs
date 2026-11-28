// Phase 7: the image card of a real run and the preview image for og:image.
// node skate-3d/tools/capture/share-shots.mjs --out <dir> [--mode daily|endless] [--metres 700]
//   [--og <file.png>]
// Rides a run with the phase-4 course bot (angel off, so the card comes at the crash), stops
// jumping after `--metres`, and writes the PNG the TEILEN button would share as
// <dir>/bildkarte-<mode>.png plus the result card as <dir>/karte-<mode>.png. --og writes the start
// screen at 1200×630 (the size of the card) with only the title, the top bar and the rider as the
// static preview image (skate-3d/assets/og-image.png). Deterministic like the
// other captures (virtual clock, wall clock at noon UTC of a fixed day).
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";

import {
  GAME_URL,
  ensureServer,
  launchBrowser,
  newGamePage,
} from "../browser/launch.mjs";
import { deterministicPage } from "./page-scripts.mjs";
import { installPhase4Bot } from "./phase4-bot.mjs";

const RUN_SEED = "3892833116";
const CARD = Object.freeze({ width: 1200, height: 630, touch: false });
const DESK = Object.freeze({ width: 1440, height: 900, touch: false });
const PREVIEW_CSS = `
  .intro > :not(.eyebrow):not(h1), .footer, #settings-open { visibility: hidden; }
  .intro h1 { font-size: 120px; }
`;

async function openGame(browser, viewport, query) {
  const { context, page, errors } = await newGamePage(browser, viewport, [
    [deterministicPage, 7],
  ]);
  await page.goto(`${GAME_URL}?${query}`, { waitUntil: "networkidle" });
  await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
  await page.evaluate(installPhase4Bot);
  await page.evaluate(() => window.advanceFrames(10));
  return { context, page, errors };
}

async function cardOfRun(browser, { mode, metres, out }) {
  const seed = mode === "daily" ? "" : `&seed=${RUN_SEED}`;
  const { context, page, errors } = await openGame(
    browser,
    DESK,
    `angel=off${seed}`,
  );
  if (mode === "daily") await page.click('[data-mode="daily"]');
  await page.click("#start");
  await page.evaluate(
    (metres) => window.botUntil(`r.distance > ${metres}`, 60 * 120),
    metres,
  );
  await page.evaluate(() => window.crashSoon());
  await page.evaluate(() =>
    window.advanceUntil("r.state === 'over'", 60 * 60, 30),
  );
  const bytes = await page.evaluate(async () => {
    const { sharedFile } = await import("./ui/share.mjs");
    for (let frame = 0; frame < 200 && !sharedFile(); frame += 1)
      await new Promise((resolve) => setTimeout(resolve, 20));
    const file = sharedFile();
    return file ? [...new Uint8Array(await file.arrayBuffer())] : null;
  });
  if (!bytes) throw new Error("Keine Bildkarte erzeugt.");
  await writeFile(join(out, `bildkarte-${mode}.png`), Buffer.from(bytes));
  await page.screenshot({ path: join(out, `karte-${mode}.png`) });
  await context.close();
  return errors;
}

async function previewImage(browser, file) {
  const { context, page, errors } = await openGame(
    browser,
    CARD,
    `seed=${RUN_SEED}`,
  );
  // Only the title, the top bar and the rider in the jungle: a preview is seen as a thumbnail.
  await page.addStyleTag({ content: PREVIEW_CSS });
  await page.evaluate(() => window.advanceFrames(2));
  await page.screenshot({ path: file });
  await context.close();
  return errors;
}

const { values } = parseArgs({
  options: {
    out: { type: "string" },
    mode: { type: "string", default: "daily" },
    metres: { type: "string", default: "700" },
    og: { type: "string" },
  },
});
await ensureServer();
const browser = await launchBrowser();
const errors = [];
try {
  if (values.out) {
    await mkdir(values.out, { recursive: true });
    for (const mode of values.mode.split(","))
      errors.push(
        ...(await cardOfRun(browser, {
          mode,
          metres: Number(values.metres),
          out: values.out,
        })),
      );
  }
  if (values.og) errors.push(...(await previewImage(browser, values.og)));
} finally {
  await browser.close();
}
process.stdout.write(
  errors.length ? `Fehler:\n${errors.join("\n")}\n` : "fertig\n",
);
process.exitCode = errors.length ? 1 : 0;
