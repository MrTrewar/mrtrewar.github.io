// Gallery of the angel section's enemies, shots and power-ups (round 2 of 2026-11-23): every
// kind of one world drawn by the real AngelActors in the shooter, frozen, at game size (one
// screenshot per world) and enlarged ×4 without smoothing; plus a frame with every warning.
// --only power (2026-11-28): every power-up, the three shield rings, both wingmen, the special
// feathers and all HUD chips in one frame, and the shock wave in a second one.
// node skate-3d/tools/art/angel-gallery.mjs --out <ordner> [--size desk,land,phone] [--only power]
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
    only: { type: "string" },
  },
});
if (!values.out) throw new Error("--out <ordner> fehlt");
const out = path.resolve(values.out);

// In the page: every power-up in rows, the feathers of each kind over the angel, all layers and
// timers running so the rings, the wingmen and every HUD chip show; `wave`: a shock wave instead.
function stagePower({ wave }) {
  const run = window.angelFlow.flight.run;
  run.tick = () => {};
  Object.assign(run, { enemies: [], enemyShots: [], beams: [], pickups: [] });
  run.shots = [];
  Object.assign(run.power, {
    rate: 2,
    spread: 1,
    shield: 3,
    wings: 2,
    wingsLeft: 9,
    pierce: 6,
    homing: 5,
    slow: 3,
    double: 8,
  });
  if (wave) {
    run.power.shield = 0;
    window.angelScene.angelView.actors.shock(run.x, run.y);
    return;
  }
  const kinds = [
    "rate",
    "spread",
    "shield",
    "wing",
    "pierce",
    "homing",
    "shock",
    "slow",
    "double",
  ];
  const perRow = run.width >= 17 ? 9 : 5;
  kinds.forEach((kind, index) => {
    const row = Math.floor(index / perRow);
    const inRow = Math.min(perRow, kinds.length - row * perRow);
    run.pickups.push({
      kind,
      x: ((index % perRow) - (inRow - 1) / 2) * 1.8,
      y: run.height * 0.62 - row * 2.2,
      age: 0,
    });
  });
  const top = run.y + 3;
  run.shots.push(
    { x: run.x - 3, y: top, vx: 0, vy: 26 },
    { x: run.x - 1, y: top, vx: 0, vy: 26, pierce: [] },
    { x: run.x + 1, y: top, vx: 12, vy: 23, homing: true },
    { x: run.x + 3, y: top, vx: -12, vy: 23, homing: true, pierce: [] },
  );
}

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
  ["rate", "spread", "shield", "wing", "pierce"].forEach((kind, index) =>
    run.pickups.push({
      kind,
      x: width / 2 - 2 - index * 1.6,
      y: rows[2] - 3,
      age: 0,
    }),
  );
  run.power.shield = 1;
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

const POWER_ONLY = values.only === "power";
// [file prefix, stage function, its options, frames to run afterwards]
const variants = (index) =>
  POWER_ONLY
    ? [
        ["power", stagePower, { wave: false }, 2],
        ["schockwelle", stagePower, { wave: true }, 9],
      ]
    : [
        ["galerie", stage, { world: index, warnings: false }, 2],
        ["warnungen", stage, { world: index, warnings: true }, 2],
      ];

async function capture(browser, size) {
  const viewport = { ...VIEWPORTS[size], deviceScaleFactor: 1 };
  const files = [];
  for (const [index, world] of WORLDS.entries()) {
    if (POWER_ONLY && index > 0) break;
    for (const [prefix, layout, options, frames] of variants(index)) {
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
        window.angelScene = await import("./render/angel-scene.mjs");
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
      await page.evaluate(layout, options);
      await page.evaluate((count) => window.advanceFrames(count), frames);
      const name = `${prefix}-${world}-${size}`;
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
