// Heap of a long shooter flight: tells a leak (rising line) from the swing between two
// collections, which the 20–50 s window of run.mjs --scene angel cannot. The shield is topped
// up before every second, so the dodging bot survives the whole time.
// node skate-3d/tools/perf/angel-heap.mjs [--world neon|dunes] [--size land] [--minutes 5] [--out datei.md]
import { writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";

import {
  GAME_URL,
  VIEWPORTS,
  ensureServer,
  launchBrowser,
  newGamePage,
} from "../browser/launch.mjs";
import { installFlyBot } from "../capture/angel-fly-bot.mjs";
import { deterministicPage } from "../capture/page-scripts.mjs";
import { instrumentWebGL } from "./page-probes.mjs";

const RUN_SEED = 3892833116;
const STEP_SECONDS = 20;
const WORLD_NAMES = Object.freeze({
  jungle: "Dschungel",
  neon: "Neonstadt",
  dunes: "Dünen",
});
const number = (value) => value.toFixed(1).replace(".", ",");

// Runs in the page: flies the given seconds and reports the heap after a forced collection.
const flyStep = (seconds) =>
  window.angelFlow.then(({ flight }) => {
    for (let second = 0; second < seconds; second++) {
      if (flight.run) flight.run.power.shield = 3;
      window.flyBot(60);
    }
    window.gc?.();
    const info = window.inspect();
    return {
      flying: info.state === "angel",
      time: info.angel?.time ?? 0,
      megabytes: performance.memory.usedJSHeapSize / 1048576,
    };
  });

async function measure(browser, { world, size, minutes }) {
  const { context, page } = await newGamePage(browser, VIEWPORTS[size], [
    [instrumentWebGL],
    [deterministicPage, 7],
  ]);
  try {
    const worldQuery = world === "jungle" ? "" : `&world=${world}`;
    await page.goto(`${GAME_URL}?seed=${RUN_SEED}&v=heap${worldQuery}`, {
      waitUntil: "networkidle",
    });
    await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
    await page.evaluate(installFlyBot);
    await page.evaluate(() => {
      window.angelFlow = import("/skate-3d/app/angel-flow.mjs");
      window.advanceFrames(20);
    });
    await page.click("#start");
    await page.evaluate(() => {
      for (let i = 0; i < 3000 && window.inspect().state === "playing"; i++)
        window.advanceFrames(1);
      for (let i = 0; i < 300 && window.inspect().state !== "angel"; i++)
        window.advanceFrames(1);
    });
    const rows = [];
    for (let step = 0; step < (minutes * 60) / STEP_SECONDS; step++) {
      const row = await page.evaluate(flyStep, STEP_SECONDS);
      rows.push(row);
      if (!row.flying) break;
    }
    return rows;
  } finally {
    await context.close();
  }
}

function render(world, size, rows) {
  const sizes = rows.map((row) => row.megabytes);
  const half = Math.floor(rows.length / 2);
  const mean = (list) =>
    list.reduce((sum, value) => sum + value, 0) / list.length;
  const first = mean(sizes.slice(0, half));
  const second = mean(sizes.slice(half));
  const minutes = (rows.at(-1).time - rows[0].time) / 60;
  const trend = (second - first) / (minutes / 2);
  return [
    `### ${WORLD_NAMES[world]}, ${size} (${VIEWPORTS[size].width}×${VIEWPORTS[size].height})`,
    "",
    `| Flugzeit (s) | ${rows.map((row) => row.time.toFixed(0)).join(" | ")} |`,
    `| --- | ${rows.map(() => "---").join(" | ")} |`,
    `| JS-Speicher (MB) | ${sizes.map(number).join(" | ")} |`,
    "",
    `Kleinster ${number(Math.min(...sizes))} MB, größter ${number(Math.max(...sizes))} MB; Mittel der ersten Hälfte ${number(first)} MB, der zweiten ${number(second)} MB: ${number(trend)} MB pro Minute.`,
    "",
  ].join("\n");
}

const { values } = parseArgs({
  options: {
    world: { type: "string", default: "jungle,neon,dunes" },
    size: { type: "string", default: "land" },
    minutes: { type: "string", default: "5" },
    out: { type: "string" },
  },
});
await ensureServer();
const browser = await launchBrowser(["--js-flags=--expose-gc"]);
const parts = [
  `# Speicher im Engel-Shooter über ${values.minutes} Minuten (Schild wird nachgefüllt, Ausweich-Bot)`,
  "",
  "Gemessen nach erzwungener Speicherbereinigung alle 20 s. Ein Leck wäre eine steigende Reihe; ein Auf und Ab ohne Richtung ist der Abstand zwischen zwei Bereinigungen.",
  "",
];
try {
  for (const world of values.world.split(","))
    for (const size of values.size.split(",")) {
      const rows = await measure(browser, {
        world,
        size,
        minutes: Number(values.minutes),
      });
      parts.push(render(world, size, rows));
    }
} finally {
  await browser.close();
}
const text = parts.join("\n");
process.stdout.write(text);
if (values.out) await writeFile(values.out, text);
