// Gallery of the angel section's enemies, shots and power-ups (round 2 of 2026-11-23): every
// kind of one world drawn by the real AngelActors in the shooter, frozen, at game size (one
// screenshot per world) and enlarged ×4 without smoothing; plus a frame with every warning.
// node skate-3d/tools/art/angel-gallery.mjs --out <ordner> [--size desk]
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
import { deterministicPage } from "../capture/page-scripts.mjs";

const WORLDS = Object.freeze(["jungle", "neon", "dunes"]);
const { values } = parseArgs({
  options: {
    out: { type: "string" },
    size: { type: "string", default: "desk" },
  },
});
if (!values.out) throw new Error("--out <ordner> fehlt");
const out = path.resolve(values.out);

// In the page: freeze the running section and lay out `scene` (lists of the run).
function stage({ world, warnings }) {
  const { flight } = window.angelFlow;
  const run = flight.run;
  run.tick = () => {};
  Object.assign(run, { enemies: [], enemyShots: [], beams: [], pickups: [] });
  const kinds = {
    0: ["knot", "toucan", "snake", "idol", "monkey", "block", "ghost"],
    1: ["drone", "scooter", "foodtruck", "robot", "subway", "block", "ghost"],
    2: ["scarab", "obelisk", "rocket", "pyramid", "sphinx", "block", "ghost"],
  }[world];
  const shots = {
    0: ["orb", "venom", "banana"],
    1: ["bolt", "burger", "doener", "pizza"],
    2: ["stone", "sand"],
  }[world];
  const width = run.width;
  const rows = [run.height * 0.82, run.height * 0.6, run.height * 0.36];
  kinds.forEach((kind, index) => {
    const row = kind === "subway" ? 2 : index < 4 ? 0 : 1;
    const inRow = kind === "subway" ? 0 : index < 4 ? index : index - 4;
    const columns = row === 0 ? 4 : 3;
    const x =
      kind === "subway" ? 0 : -width / 2 + (width * (inRow + 0.5)) / columns;
    const enemy = run.spawnEnemy(kind, x, rows[row]);
    Object.assign(enemy, { x, y: rows[row], warn: false, danger: null });
    if (kind === "scooter") enemy.side = 1;
  });
  if (world === 1) {
    const jet = run.spawnEnemy("robot", width / 2 - 2, rows[2] - 4.5);
    Object.assign(jet, {
      form: "jet",
      warn: false,
      danger: { type: "ray", x: 0, y: 0, dx: 0, dy: -1 },
    });
  }
  shots.forEach((kind, index) =>
    run.enemyShots.push({
      kind,
      x: -width / 2 + 2 + index * 1.6,
      y: rows[2] - 3,
      vx: 0,
      vy: -8,
    }),
  );
  ["rate", "spread", "shield"].forEach((kind, index) =>
    run.pickups.push({
      kind,
      x: width / 2 - 2 - index * 1.6,
      y: rows[2] - 3,
      age: 0,
    }),
  );
  run.power.shield = true;
  if (!warnings) return;
  run.enemies = [];
  const lane = run.spawnEnemy(
    world === 1 ? "subway" : "rocket",
    0,
    run.height * 0.5,
    { side: 1 },
  );
  lane.y = world === 1 ? run.height * 0.5 : -2;
  if (world === 0) {
    const toucan = run.spawnEnemy("toucan", -3, run.height * 0.8);
    Object.assign(toucan, {
      warn: true,
      danger: { type: "ray", x: -3, y: run.height * 0.8, dx: 0.6, dy: -0.8 },
    });
  }
  if (world === 2) {
    const pyramid = run.spawnEnemy("pyramid", 3, run.height * 0.78);
    run.beams.push({
      owner: pyramid.id,
      x: 3,
      y: run.height * 0.78,
      dx: -0.5,
      dy: -0.866,
      step: "fire",
      left: 1,
      width: 0.7,
    });
    run.beams.push({
      owner: pyramid.id,
      x: 3,
      y: run.height * 0.78,
      dx: 0.3,
      dy: -0.95,
      step: "charge",
      left: 1,
      width: 0.7,
    });
  }
}

async function capture(browser, size) {
  const viewport = { ...VIEWPORTS[size], deviceScaleFactor: 1 };
  const files = [];
  for (const [index, world] of WORLDS.entries()) {
    for (const warnings of [false, true]) {
      const { context, page } = await newGamePage(browser, viewport, [
        [deterministicPage, 7],
      ]);
      const query = index ? `&world=${world}` : "";
      await page.goto(`${GAME_URL}?seed=3892833116${query}`, {
        waitUntil: "networkidle",
      });
      await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
      await page.evaluate(async () => {
        window.inspect = (await import("./app/main.mjs")).inspectGame;
        window.angelFlow = await import("./app/angel-flow.mjs");
        window.advanceFrames(10);
      });
      await page.click("#start");
      await page.evaluate(() => {
        for (
          let frame = 0;
          frame < 4000 && window.inspect().state !== "angel";
          frame++
        )
          window.advanceFrames(1);
        window.advanceFrames(100);
      });
      await page.evaluate(stage, { world: index, warnings });
      await page.evaluate(() => window.advanceFrames(2));
      const name = `${warnings ? "warnungen" : "galerie"}-${world}-${size}`;
      const file = path.join(out, `${name}.png`);
      await page.screenshot({ path: file });
      execFileSync("magick", [
        file,
        "-filter",
        "point",
        "-resize",
        "400%",
        path.join(out, `${name}-x4.png`),
      ]);
      files.push(file);
      await context.close();
    }
  }
  return files;
}

await ensureServer();
await mkdir(out, { recursive: true });
const browser = await launchBrowser();
try {
  for (const size of values.size.split(",")) {
    const files = await capture(browser, size);
    process.stdout.write(`${files.join("\n")}\n`);
  }
} finally {
  await browser.close();
}
