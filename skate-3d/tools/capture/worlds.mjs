// Phase 5 part 2 evidence per world: start, flight, grind, push gap, brake stones, the signature
// chunk, every course block, beats, cassette, post, gate and its dissolve, and the crash on the
// world's ground, per size. The run starts in the world (?world=, only for measuring and
// capture runs); the course bot of the phase-4 captures rides, each picture is taken the first
// time its condition holds.
// node skate-3d/tools/capture/worlds.mjs --out <ordner> --world neon [--size desk,land,phone]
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
import { deterministicPage } from "./page-scripts.mjs";
import { installPhase4Bot } from "./phase4-bot.mjs";

const WORLD_INDEX = Object.freeze({ jungle: 0, neon: 1, dunes: 2 });
const SIGNATURES = Object.freeze({
  jungle: "e.chunk === 'mushroom-grove' || e.chunk === 'crumble-bridge'",
  neon: "e.chunk === 'elevated-train'",
  dunes: "e.chunk === 'dune-wave'",
});

// Conditions on inspectGame() (`r`) inside the world; `ahead(e, from, to)`: e.at is that far ahead.
function shotsFor(world) {
  const near = (test, from, to) =>
    `r.surfaces.some(e => (${test}) && ahead(e, ${from}, ${to}))`;
  const props = (type, from, to) =>
    `r.props.some(p => p.type === '${type}' && !p.taken && ahead(p, ${from}, ${to}))`;
  return {
    flight: "r.air && r.air.time > 0.3",
    grind: "r.rail !== null && r.rail !== undefined",
    push: near("e.cue === 'push'", 1, 9),
    brake: near("e.motif === 'stone' || e.motif === 'brake'", 2, 10),
    signature: near(SIGNATURES[world], 0, 9),
    kicker: near("e.motif === 'kicker'", 3, 8),
    slope: near("e.motif === 'slope'", 3, 9),
    crumble: near("e.motif === 'crumble' && e.touched === undefined", 5, 11),
    "crumble-shake":
      "r.surfaces.some(e => e.motif === 'crumble' && e.touched !== undefined && r.time - e.touched > 0.15)",
    spring: near("e.motif === 'mushroom'", 5, 11),
    mover: near("e.motif === 'mover'", 2, 10),
    block: "r.props.some(p => p.type === 'block' && ahead(p, 4, 9))",
    beats:
      "r.props.filter(p => p.type === 'beat' && !p.taken && ahead(p, 1, 12)).length >= 4",
    cassette: props("cassette", 4, 10),
    post: "r.props.some(p => p.type === 'post' && ahead(p, 3, 9))",
    gate: "r.props.some(p => p.type === 'gate' && ahead(p, 4, 10))",
  };
}

function readOptions() {
  const { values } = parseArgs({
    options: {
      out: { type: "string" },
      world: { type: "string", default: "neon" },
      size: { type: "string", default: "desk,land,phone" },
      scale: { type: "string", default: "desk=1,land=3,phone=3" },
      "run-seed": { type: "string", default: "12" },
      frames: { type: "string", default: "12000" },
      only: { type: "string", default: "" },
    },
  });
  if (!values.out) throw new Error("--out <ordner> fehlt");
  if (!(values.world in WORLD_INDEX))
    throw new Error(`--world ${values.world}: jungle, neon oder dunes`);
  const all = shotsFor(values.world);
  const only = values.only
    ? values.only.split(",").map((name) => name.trim())
    : Object.keys(all);
  const scales = Object.fromEntries(
    values.scale
      .split(",")
      .map((pair) =>
        pair
          .split("=")
          .map((part, index) => (index ? Number(part) : part.trim())),
      ),
  );
  return {
    out: path.resolve(values.out),
    world: values.world,
    level: WORLD_INDEX[values.world],
    sizes: values.size.split(",").map((size) => size.trim()),
    scales,
    runSeed: values["run-seed"],
    frames: Number(values.frames),
    shots: Object.fromEntries(
      only.filter((name) => all[name]).map((name) => [name, all[name]]),
    ),
  };
}

// Rides until one open condition holds in the world (or the gate dissolve leaves it).
async function nextShot(page, open, level, maxFrames) {
  return page.evaluate(
    ({ sources, maxFrames, level }) => {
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
        if (
          r.gate.active &&
          r.gate.share > 0.3 &&
          r.stage % 3 === (level + 1) % 3 &&
          sources["gate-dissolve"] !== undefined
        )
          name = "gate-dissolve";
        else if (r.level !== level) return false;
        else name = checks.find(([, check]) => check(r, ahead))?.[0] ?? null;
        return name !== null;
      };
      return {
        ...window.botUntil("window.__shotCheck(r)", maxFrames, 0),
        name,
      };
    },
    { sources: open, maxFrames, level },
  );
}

async function captureSize(browser, size, options) {
  const viewport = {
    ...VIEWPORTS[size],
    deviceScaleFactor: options.scales[size] || 1,
  };
  const { context, page, errors } = await newGamePage(browser, viewport, [
    [deterministicPage, 7],
  ]);
  await page.goto(
    `${GAME_URL}?seed=${options.runSeed}&world=${options.world}`,
    { waitUntil: "networkidle" },
  );
  await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
  await page.evaluate(installPhase4Bot);
  await page.evaluate(() => window.advanceFrames(10));
  await page.click("#start");
  await page.evaluate(() => window.botUntil("r.time > 1.2", 400, 0));
  const shot = async (name) => {
    const file = `${size}-${options.world}-${name}.png`;
    await page.screenshot({ path: path.join(options.out, file) });
    return file;
  };
  const taken = [await shot("start")];
  const open = { ...options.shots, "gate-dissolve": "false" };
  let framesLeft = options.frames;
  while (Object.keys(open).length && framesLeft > 0) {
    const result = await nextShot(page, open, options.level, framesLeft);
    framesLeft -= result.frame + 1;
    if (!result.reached) break;
    taken.push(await shot(result.name));
    delete open[result.name];
    await page.evaluate(() => window.botUntil("false", 2, 0));
  }
  // The crash: at the next frame in the world the rider rolls off on purpose.
  const inWorld = await page.evaluate(
    (level) => window.botUntil(`r.level === ${level}`, 60 * 90, 0).reached,
    options.level,
  );
  if (
    inWorld &&
    (await page.evaluate(() => window.inspect().state)) === "playing"
  ) {
    await page.evaluate(() => window.crashSoon());
    const crash = await page.evaluate(() =>
      window.advanceUntil("r.state === 'crashing'", 60 * 20, 0),
    );
    if (crash.reached) {
      await page.evaluate(() => window.advanceFrames(22));
      taken.push(await shot("crash"));
    } else open.crash = "";
  } else open.crash = "";
  const facts = await page.evaluate(() => ({
    distance: Math.round(window.inspect().distance),
    state: window.inspect().state,
    environment: window.inspect().environment,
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
      `${size}: ${report.taken.length} Bilder, fehlend: ${report.missing.join(", ") || "keine"}, ${JSON.stringify(report.facts)}, Fehler: ${report.errors.length} ${report.errors.slice(0, 2).join(" | ")}\n`,
    );
  }
} finally {
  await browser.close();
}
await writeFile(
  path.join(options.out, `${options.world}-${options.runSeed}.json`),
  `${JSON.stringify(reports, null, 1)}\n`,
);
