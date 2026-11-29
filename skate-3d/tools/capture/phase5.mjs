// Phase-5 evidence: every new course block of the jungle in view (kicker, crumbling plate before
// and while it shakes, mushroom and its bounce, low obstacle, beats, cassette, track post, gate
// and its pixel dissolve) and the water crash, per size. The course bot of the phase-4 captures
// rides; each picture is taken the first time its condition holds.
// node skate-3d/tools/capture/phase5.mjs --out <ordner> [--size desk,land,phone]
//   [--scale desk=1,land=3,phone=3] [--run-seed 12] [--frames 9000] [--only kicker,gate]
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

// Conditions on inspectGame() (`r`); `ahead(e, from, to)`: e.at is that far ahead of the rider.
const SHOTS = Object.freeze({
  kicker:
    "r.level === 0 && r.surfaces.some(e => e.motif === 'kicker' && ahead(e, 3, 8))",
  crumble:
    "r.level === 0 && r.surfaces.some(e => e.motif === 'crumble' && e.touched === undefined && ahead(e, 5, 11))",
  "crumble-shake":
    "r.level === 0 && r.surfaces.some(e => e.motif === 'crumble' && e.touched !== undefined && r.time - e.touched > 0.15)",
  mushroom:
    "r.level === 0 && r.surfaces.some(e => e.motif === 'mushroom' && ahead(e, 5, 11))",
  "mushroom-flight":
    "r.level === 0 && r.air && r.surfaces.some(e => e.motif === 'mushroom' && ahead(e, -9, -3))",
  block:
    "r.level === 0 && r.props.some(p => p.type === 'block' && ahead(p, 4, 9))",
  beats:
    "r.level === 0 && r.props.filter(p => p.type === 'beat' && !p.taken && ahead(p, 1, 12)).length >= 4",
  cassette:
    "r.level === 0 && r.props.some(p => p.type === 'cassette' && !p.taken && ahead(p, 4, 10))",
  post: "r.level === 0 && r.props.some(p => p.type === 'post' && ahead(p, 3, 9))",
  gate: "r.level === 0 && r.props.some(p => p.type === 'gate' && ahead(p, 4, 10))",
  "gate-dissolve": "r.gate.active && r.gate.share > 0.3",
});

function readOptions() {
  const { values } = parseArgs({
    options: {
      out: { type: "string" },
      size: { type: "string", default: "desk,land,phone" },
      scale: { type: "string", default: "desk=1,land=3,phone=3" },
      "run-seed": { type: "string", default: "12" },
      frames: { type: "string", default: "9000" },
      only: { type: "string", default: "" },
      water: { type: "boolean", default: true },
    },
  });
  if (!values.out) throw new Error("--out <ordner> fehlt");
  const scales = Object.fromEntries(
    values.scale
      .split(",")
      .map((pair) =>
        pair
          .split("=")
          .map((part, index) => (index ? Number(part) : part.trim())),
      ),
  );
  const only = values.only
    ? values.only.split(",").map((name) => name.trim())
    : Object.keys(SHOTS);
  return {
    out: path.resolve(values.out),
    sizes: values.size.split(",").map((size) => size.trim()),
    scales,
    runSeed: values["run-seed"],
    frames: Number(values.frames),
    shots: Object.fromEntries(
      only.filter((name) => SHOTS[name]).map((name) => [name, SHOTS[name]]),
    ),
    water: values.water && (!values.only || only.includes("water")),
  };
}

async function captureSize(browser, size, options) {
  const viewport = {
    ...VIEWPORTS[size],
    deviceScaleFactor: options.scales[size] || 1,
  };
  const { context, page, errors } = await newGamePage(browser, viewport, [
    [deterministicPage, 7],
  ]);
  // A water-only pass keeps the angel mode: its transition shows the skate frame long enough,
  // while ?angel=off slides the result card over the splash.
  const waterOnly = options.water && !Object.keys(options.shots).length;
  await page.goto(`${GAME_URL}?seed=${options.runSeed}${waterOnly ? "" : "&angel=off"}`, {
    waitUntil: "networkidle",
  });
  await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
  await page.evaluate(installPhase4Bot);
  await page.evaluate(() => window.advanceFrames(10));
  await page.click("#start");
  const open = { ...options.shots };
  const taken = [];
  let framesLeft = options.frames;
  while (Object.keys(open).length && framesLeft > 0) {
    const result = await page.evaluate(
      ({ sources, maxFrames }) => {
        const ahead = (thing, from, to) => {
          const gap = thing.at - window.inspect().distance;
          return gap >= from && gap <= to;
        };
        const checks = Object.entries(sources).map(([name, source]) => [
          name,
          new Function("r", "ahead", `return (${source});`),
        ]);
        let name = null;
        window.__shotCheck = (r) => {
          name = checks.find(([, check]) => check(r, ahead))?.[0] ?? null;
          return name !== null;
        };
        return {
          ...window.botUntil("window.__shotCheck(r)", maxFrames, 0),
          name,
        };
      },
      { sources: open, maxFrames: framesLeft },
    );
    framesLeft -= result.frame + 1;
    if (!result.reached) break;
    const file = `${size}-${result.name}.png`;
    await page.screenshot({ path: path.join(options.out, file) });
    taken.push(file);
    delete open[result.name];
    await page.evaluate(() => window.botUntil("false", 2, 0));
  }
  if (
    options.water &&
    (await page.evaluate(() => window.inspect().state)) === "playing"
  ) {
    await page.evaluate(() => window.crashSoon());
    const crash = await page.evaluate(() =>
      window.advanceUntil("r.state === 'crashing'", 60 * 20, 0),
    );
    if (crash.reached) {
      await page.evaluate(() => window.advanceFrames(22));
      const file = `${size}-water.png`;
      await page.screenshot({ path: path.join(options.out, file) });
      taken.push(file);
    }
  }
  const facts = await page.evaluate(() => ({
    distance: window.inspect().distance,
    state: window.inspect().state,
  }));
  await context.close();
  return { size, taken, missing: Object.keys(open), facts, errors };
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
    process.stdout.write(
      `${size}: ${report.taken.length} Bilder, fehlend: ${report.missing.join(", ") || "keine"}, ${JSON.stringify(report.facts)}, Fehler: ${report.errors.length}\n`,
    );
  }
} finally {
  await browser.close();
}
await writeFile(
  path.join(options.out, `phase5-${options.runSeed}.json`),
  `${JSON.stringify(reports, null, 1)}\n`,
);
