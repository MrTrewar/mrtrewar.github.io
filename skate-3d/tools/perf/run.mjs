// Render budget check: draw calls, triangles, shader links, CPU time per frame and heap growth.
// node skate-3d/tools/perf/run.mjs [--size desk,land,phone] [--throttle 1,4] [--seed 7] [--scene ride|angel]
//   [--world jungle|neon|dunes] [--mode daily] [--out datei.md]
// --mode daily (phase 7) rides the daily line: the second, measured run has the ghost of the first
// beside it (a second simulation, meta/ghost-replay.mjs); the report counts the frames it shows.
// --world (phase 5 part 2) starts the run in that world (?world=, only for measuring) and rides
// with the course bot of the captures, which pushes and brakes, for 30 s in the world.
import { writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";

import {
  GAME_URL,
  VIEWPORTS,
  ensureServer,
  gameEntryPath,
  launchBrowser,
  newGamePage,
} from "../browser/launch.mjs";
import { deterministicPage, installDriver } from "../capture/page-scripts.mjs";
import { installPhase4Bot } from "../capture/phase4-bot.mjs";
import { measureAngel, renderAngelResult } from "./angel-scene.mjs";
import { checkBudget, summarizeFrames } from "./budget.mjs";
import {
  installFrameSampler,
  instrumentWebGL,
  rendererInfo,
  soundLine,
  soundSummary,
} from "./page-probes.mjs";

const WARMUP_SECONDS = 10;
const WORLD_NAMES = Object.freeze(["Dschungel", "Neonstadt", "Dünen"]);
const WORLD_INDEX = Object.freeze({ jungle: 0, neon: 1, dunes: 2 });
const WORLD_SECONDS = 30;
const MB = 1024 * 1024;

const ride = (page, condition, maxFrames) =>
  page.evaluate(
    ({ condition, maxFrames }) => window.rideUntil(condition, maxFrames),
    { condition, maxFrames },
  );
const snapshot = (page) =>
  page.evaluate(() => {
    window.gc?.();
    return window.perfSnapshot();
  });

const botRide = (page, condition, maxFrames) =>
  page.evaluate(
    ({ condition, maxFrames }) => window.botUntil(condition, maxFrames, 0),
    { condition, maxFrames },
  );

// One run in a given world: warm-up, then 30 s (or until the gate leads out of the world).
async function rideWorld(page, world) {
  const level = WORLD_INDEX[world];
  // A fresh course bot per run: crashSoon() of the run before left it without jumps. After
  // NOCHMAL the run starts a few frames later; the bot stops at once outside a ride.
  await page.evaluate(installPhase4Bot);
  await page.evaluate(() => window.advanceUntil("r.state === 'playing'", 600, 0));
  await botRide(page, `r.time >= ${WARMUP_SECONDS}`, 1200);
  const afterWarmup = await snapshot(page);
  const stayed = await botRide(page, `r.level !== ${level} || r.time >= ${WARMUP_SECONDS + WORLD_SECONDS}`, 60 * 60);
  const afterRide = await snapshot(page);
  await page.evaluate(() => {
    window.crashSoon();
    for (let frame = 0; frame < 5400 && window.inspect().state !== "over"; frame++) window.advanceFrames(1);
  });
  return { afterWarmup, afterRide, egypt: stayed };
}

async function rideOnce(page, world) {
  if (world) return rideWorld(page, world);
  await ride(page, `r.time >= ${WARMUP_SECONDS}`, 1200);
  const afterWarmup = await snapshot(page);
  const egypt = await ride(page, "r.level >= 2", 5400);
  await ride(page, "false", 300);
  const afterRide = await snapshot(page);
  await page.evaluate(() => {
    window.releaseBot();
    // Phase 5: longer platforms, an idle rider falls later; then the angel flight until a hit.
    for (let frame = 0; frame < 5400 && window.inspect().state !== "over"; frame++) window.advanceFrames(1);
  });
  return { afterWarmup, afterRide, egypt };
}

async function measureOne(browser, { size, throttle, seed, entryPath, world, mode }) {
  const { context, page, errors } = await newGamePage(
    browser,
    VIEWPORTS[size],
    [[instrumentWebGL], [deterministicPage, seed]],
  );
  try {
    const cdp = await context.newCDPSession(page);
    await page.goto(`${GAME_URL}?v=perf${world ? `&world=${world}` : ""}`, {
      waitUntil: "networkidle",
    });
    await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
    if (mode === "daily") await page.click('[data-mode="daily"]');
    await page.evaluate(installDriver, entryPath);
    await page.evaluate(installFrameSampler);
    // World index per frame (renderer modules exist since phase 1; older builds report -1).
    await page.evaluate(async () => {
      const scene = await import("./render/scene.mjs").catch(() => null);
      if (scene?.view?.world) window.__perfLevel = () => scene.view.world.index;
      const ghost = await import("./render/ghost.mjs").catch(() => null);
      window.__perfGhost = () => ghost?.ghostView.group?.visible === true;
    });
    await page.evaluate(() => window.advanceFrames(20));
    const atIntro = await snapshot(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: throttle });
    await page.click("#start");
    await page.evaluate(() => {
      window.__perf.sampling = true;
    });
    const atStart = await snapshot(page);
    const firstRun = await rideOnce(page, world);
    // Second run on the same page: steady state, so heap growth is not world construction.
    await page.click("#retry");
    const secondRun = await rideOnce(page, world);
    const { afterWarmup, afterRide } = secondRun;
    const egypt = firstRun.egypt;
    const atEnd = await snapshot(page);
    const sound = await soundSummary(page);
    const frames = await page.evaluate(() => window.__perf.frames);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    const minutes = (afterRide.gameTime - afterWarmup.gameTime) / 60;
    const heapGrowth =
      afterWarmup.heapBytes === null
        ? NaN
        : (afterRide.heapBytes - afterWarmup.heapBytes) / MB / minutes;
    const summary = summarizeFrames(frames);
    const worlds = [...new Set(frames.map((frame) => frame.level))].map(
      (level) => {
        const own = frames.filter((frame) => frame.level === level);
        return {
          level,
          summary: summarizeFrames(own),
          programsLinked: own.at(-1).programs - own[0].programs,
        };
      },
    );
    return {
      size,
      throttle,
      errors,
      summary,
      reachedEgypt: egypt.reached,
      ghostFrames: frames.filter((frame) => frame.ghost).length,
      mode,
      world,
      programs: {
        atIntro: atIntro.programsLinked,
        atStart: atStart.programsLinked,
        atEnd: atEnd.programsLinked,
      },
      liveObjects: {
        buffers: [afterWarmup.buffersLive, afterRide.buffersLive],
        textures: [afterWarmup.texturesLive, afterRide.texturesLive],
      },
      heapGrowthMbPerMinute: heapGrowth,
      sound,
      worlds,
      budget: checkBudget({
        summary,
        shadersCompiledWhilePlaying:
          atEnd.programsLinked - atStart.programsLinked,
        heapGrowthMbPerMinute: heapGrowth,
        throttle,
      }),
    };
  } finally {
    await context.close();
  }
}

const number = (value, digits = 0) =>
  Number.isFinite(value)
    ? value.toLocaleString("de-DE", {
        maximumFractionDigits: digits,
        minimumFractionDigits: digits,
      })
    : "–";
const verdict = (ok) =>
  ok === null ? "nicht bewertet" : ok ? "eingehalten" : "überschritten";

function renderResult(result) {
  const { summary } = result;
  const lines = [
    `### ${result.size} (${VIEWPORTS[result.size].width}×${VIEWPORTS[result.size].height}), CPU-Drosselung ×${result.throttle}`,
    `${summary.frames} Bilder in zwei Läufen vom Start bis zur Endkarte, ${result.world ? `Start in ${result.world}` : `Ägypten ${result.reachedEgypt ? "erreicht" : "nicht erreicht"}`}.`,
    "",
    "| Größe | Median | p95 | Maximum |",
    "| --- | --- | --- | --- |",
    `| Draw-Calls pro Bild | ${number(summary.draws.p50)} | ${number(summary.draws.p95)} | ${number(summary.draws.max)} |`,
    `| Dreiecke pro Bild | ${number(summary.triangles.p50)} | ${number(summary.triangles.p95)} | ${number(summary.triangles.max)} |`,
    `| CPU-Zeit pro Bild (ms) | ${number(summary.cpuMs.p50, 1)} | ${number(summary.cpuMs.p95, 1)} | ${number(summary.cpuMs.max, 1)} |`,
    "",
    `Shader-Programme: ${result.programs.atIntro} im Menü, ${result.programs.atEnd} nach dem Lauf (${result.programs.atEnd - result.programs.atStart} während des Spiels gelinkt). ` +
      `Lebende WebGL-Puffer ${result.liveObjects.buffers.join(" → ")}, Texturen ${result.liveObjects.textures.join(" → ")} (zweiter Lauf: nach ${WARMUP_SECONDS} s → Ende der Fahrt).`,
    soundLine(result.sound),
    ...(result.mode === "daily" ? [`Tagesline: Ghost in ${result.ghostFrames} von ${summary.frames} Bildern sichtbar.`] : []),
    "",
    "| Welt | Bilder | Draw-Calls Median / Max | Dreiecke Median / Max | CPU p95 (ms) | Shader-Links |",
    "| --- | --- | --- | --- | --- | --- |",
    ...result.worlds.map(
      ({ level, summary: own, programsLinked }) =>
        `| ${WORLD_NAMES[level] ?? "unbekannt"} | ${own.frames} | ${number(own.draws.p50)} / ${number(own.draws.max)} | ${number(own.triangles.p50)} / ${number(own.triangles.max)} | ${number(own.cpuMs.p95, 1)} | ${programsLinked} |`,
    ),
    "",
    "| Budget (gesamter Lauf) | Wert | Grenze | Ergebnis |",
    "| --- | --- | --- | --- |",
    ...result.budget.map(
      (row) =>
        `| ${row.label} | ${number(row.value, row.id === "frameTime" || row.id === "heapGrowth" ? 1 : 0)} | ${number(row.limit)} | ${verdict(row.ok)} |`,
    ),
  ];
  if (result.errors.length)
    lines.push("", `Fehler auf der Seite: ${result.errors.join("; ")}`);
  return lines.join("\n");
}

async function main() {
  const { values } = parseArgs({
    options: {
      size: { type: "string", default: "desk" },
      throttle: { type: "string", default: "1,4" },
      seed: { type: "string", default: "7" },
      scene: { type: "string", default: "ride" },
      out: { type: "string" },
      world: { type: "string" },
      mode: { type: "string", default: "endless" },
    },
  });
  await ensureServer();
  const entryPath = await gameEntryPath();
  const browser = await launchBrowser([
    "--enable-precise-memory-info",
    "--js-flags=--expose-gc",
  ]);
  const results = [];
  let renderer = "";
  try {
    const probe = await browser.newPage();
    renderer = await probe.evaluate(rendererInfo);
    await probe.close();
    for (const size of values.size.split(",")) {
      for (const throttle of values.throttle.split(",").map(Number)) {
        const measure = values.scene === "angel" ? measureAngel : measureOne;
        results.push(
          await measure(browser, {
            size,
            throttle,
            seed: Number(values.seed),
            entryPath,
            world: values.world,
            mode: values.mode,
          }),
        );
      }
    }
  } finally {
    await browser.close();
  }
  const text =
    [
      `# Performance (${new Date().toISOString().slice(0, 10)}, ${entryPath})`,
      `Grafik: ${renderer}. Chrome ohne Fenster, Seed ${values.seed}${values.world ? `, Start in ${values.world} (Kurs-Bot, ${WORLD_SECONDS} s in der Welt)` : ""}.`,
      ...results.map((result) =>
        values.scene === "angel"
          ? renderAngelResult(result, number, verdict)
          : renderResult(result),
      ),
    ].join("\n\n") + "\n";
  if (values.out) await writeFile(values.out, text);
  process.stdout.write(text);
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error}\n`);
  process.exit(1);
});
