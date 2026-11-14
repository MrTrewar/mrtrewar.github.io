// Screenshots of fixed game states for the three reference sizes.
// node skate-3d/tools/capture/run.mjs --out <ordner> [--world jungle,city,egypt] [--state start,air,...]
//   [--size desk,land,phone] [--seed 7]
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";

import {
  VIEWPORTS,
  ensureServer,
  gameEntryPath,
  launchBrowser,
  newGamePage,
  GAME_URL,
} from "../browser/launch.mjs";
import { deterministicPage, installDriver } from "./page-scripts.mjs";
import { STATES, WORLDS, playSession } from "./scenes.mjs";

const list = (value, allowed, label) => {
  const items = value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const unknown = items.filter((item) => !allowed.includes(item));
  if (unknown.length)
    throw new Error(
      `Unbekannte ${label}: ${unknown.join(", ")}. Erlaubt: ${allowed.join(", ")}`,
    );
  return items;
};

function readOptions() {
  const { values } = parseArgs({
    options: {
      out: { type: "string" },
      world: { type: "string", default: "jungle" },
      state: { type: "string", default: "start,air,grind,crash,end" },
      size: { type: "string", default: Object.keys(VIEWPORTS).join(",") },
      seed: { type: "string", default: "7" },
    },
  });
  if (!values.out) throw new Error("--out <ordner> fehlt");
  return {
    out: path.resolve(values.out),
    worlds: list(values.world, Object.keys(WORLDS), "Welt"),
    states: new Set(list(values.state, [...STATES], "Zustände")),
    sizes: list(values.size, Object.keys(VIEWPORTS), "Bildgröße"),
    seed: Number(values.seed),
  };
}

async function captureOne(browser, { size, world, options, entryPath }) {
  const { context, page, errors } = await newGamePage(
    browser,
    VIEWPORTS[size],
    [[deterministicPage, options.seed]],
  );
  const files = [];
  try {
    await page.goto(`${GAME_URL}?v=capture`, { waitUntil: "networkidle" });
    await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
    await page.evaluate(installDriver, entryPath);
    const shot = async (state) => {
      const file = path.join(options.out, `${size}-${world}-${state}.png`);
      await page.screenshot({ path: file });
      const run = await page.evaluate(() => window.inspect());
      files.push({
        file: path.basename(file),
        time: run.time,
        score: run.score,
        level: run.level,
        state: run.state,
      });
    };
    const notes = await playSession({
      page,
      world,
      wanted: options.states,
      shot,
    });
    return { size, world, files, notes, errors };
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
  const sessions = [];
  try {
    for (const world of options.worlds) {
      for (const size of options.sizes)
        sessions.push(
          await captureOne(browser, { size, world, options, entryPath }),
        );
    }
  } finally {
    await browser.close();
  }
  const summary = { seed: options.seed, entryPath, sessions };
  await writeFile(
    path.join(options.out, "capture.json"),
    JSON.stringify(summary, null, 2),
  );
  const problems = sessions.flatMap((session) => [
    ...session.notes,
    ...session.errors,
  ]);
  process.stdout.write(
    `${sessions.reduce((sum, s) => sum + s.files.length, 0)} Bilder in ${options.out}\n`,
  );
  if (problems.length) {
    process.stdout.write(`Hinweise:\n- ${problems.join("\n- ")}\n`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error}\n`);
  process.exit(1);
});
