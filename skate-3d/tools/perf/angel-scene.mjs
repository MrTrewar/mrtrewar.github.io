// Render budget of the angel section (spec 16.6, section 7): from the crash through the
// transition and FLIGHT_SECONDS of shooter flown by the dodging bot, until the hit and the card.
// Used by run.mjs --scene angel. Since phase 7 the tool tops up the shield every second (as
// angel-heap.mjs does), so every measurement covers the whole flight (Neon at 844×390 was hit after
// 7 s before); the rings it draws make the count of draw calls a worst case. The heap row only
// extrapolates 50 s of flight and says so: a leak is told from the swing between two collections
// by angel-heap.mjs over minutes.
import { VIEWPORTS, GAME_URL, newGamePage } from "../browser/launch.mjs";
import { installFlyBot } from "../capture/angel-fly-bot.mjs";
import { deterministicPage } from "../capture/page-scripts.mjs";
import { checkBudget, summarizeFrames } from "./budget.mjs";
import {
  installFrameSampler,
  instrumentWebGL,
  soundLine,
  soundSummary,
} from "./page-probes.mjs";

const FLIGHT_SECONDS = 60;
const HEAP_FROM = 10;
const MB = 1024 * 1024;
const RUN_SEED = 3892833116;
const HEAP_VERDICT =
  "nicht belastbar (zu kurzes Fenster), siehe tools/perf/angel-heap.mjs";

// Runs in the page: flies `seconds` with a full shield, returns the state afterwards.
const flyShielded = (seconds) =>
  import("./app/angel-flow.mjs").then(({ flight }) => {
    for (let second = 0; second < seconds; second++) {
      if (window.inspect().state !== "angel") break;
      if (flight.run) flight.run.power.shield = 3;
      window.flyBot(60);
    }
    return window.inspect().state;
  });

// A heap slope from FLIGHT_SECONDS − HEAP_FROM seconds is no evidence of a leak (phase 6 round 2:
// 1.5–4.1 MB/min here, 0.2–0.3 MB/min over 5 minutes); the row shows the value, judges nothing.
const heapNotJudged = (row) =>
  row.id === "heapGrowth" ? { ...row, ok: null, note: "heap" } : row;

const heapAt = (page) =>
  page.evaluate(() => {
    window.gc?.();
    const { angel } = window.inspect();
    return {
      bytes: performance.memory?.usedJSHeapSize ?? null,
      time: angel.time,
      programs: window.__perf.counters.programsLinked,
    };
  });

// world: the run starts there (?world=), so the angel meets that world's enemies (round 2).
export async function measureAngel(browser, { size, throttle, seed, world }) {
  const { context, page, errors } = await newGamePage(
    browser,
    VIEWPORTS[size],
    [[instrumentWebGL], [deterministicPage, seed]],
  );
  try {
    const cdp = await context.newCDPSession(page);
    const worldQuery = world ? `&world=${world}` : "";
    await page.goto(`${GAME_URL}?seed=${RUN_SEED}&v=perf-angel${worldQuery}`, {
      waitUntil: "networkidle",
    });
    await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
    await page.evaluate(installFlyBot);
    await page.evaluate(installFrameSampler);
    await page.evaluate(() => window.advanceFrames(20));
    const atIntro = await heapAt(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: throttle });
    await page.click("#start");
    const atStart = await heapAt(page);
    await page.evaluate(() => {
      for (let i = 0; i < 3000 && window.inspect().state === "playing"; i++)
        window.advanceFrames(1);
      window.__perf.sampling = true;
      for (let i = 0; i < 300 && window.inspect().state !== "angel"; i++)
        window.advanceFrames(1);
    });
    await page.evaluate(flyShielded, HEAP_FROM);
    const early = await heapAt(page);
    const state = await page.evaluate(flyShielded, FLIGHT_SECONDS - HEAP_FROM);
    const late = await heapAt(page);
    await page.evaluate(() => {
      for (let i = 0; i < 7200 && window.inspect().state !== "over"; i++)
        window.advanceFrames(1);
    });
    const atEnd = await heapAt(page);
    const sound = await soundSummary(page);
    const frames = await page.evaluate(() => window.__perf.frames);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    const minutes = (late.time - early.time) / 60;
    const heapGrowth =
      early.bytes === null || minutes <= 0
        ? NaN
        : (late.bytes - early.bytes) / MB / minutes;
    const summary = summarizeFrames(frames);
    return {
      size,
      throttle,
      errors,
      summary,
      flown: late.time,
      survived: state === "angel",
      sound,
      programs: { atIntro: atIntro.programs, atEnd: atEnd.programs },
      budget: checkBudget({
        summary,
        shadersCompiledWhilePlaying: atEnd.programs - atStart.programs,
        heapGrowthMbPerMinute: heapGrowth,
        throttle,
      }).map(heapNotJudged),
    };
  } finally {
    await context.close();
  }
}

export function renderAngelResult(result, number, verdict) {
  const { summary } = result;
  const lines = [
    `### Engel-Abschnitt ${result.size} (${VIEWPORTS[result.size].width}×${VIEWPORTS[result.size].height}), CPU-Drosselung ×${result.throttle}`,
    `${summary.frames} Bilder vom Sturz über den Übergang bis zur Karte, ${number(result.flown, 1)} s Shooter mit Ausweich-Bot, Schild vom Werkzeug nachgefüllt${result.survived ? "" : " (trotzdem vorher getroffen)"}.`,
    "",
    "| Größe | Median | p95 | Maximum |",
    "| --- | --- | --- | --- |",
    `| Draw-Calls pro Bild | ${number(summary.draws.p50)} | ${number(summary.draws.p95)} | ${number(summary.draws.max)} |`,
    `| Dreiecke pro Bild | ${number(summary.triangles.p50)} | ${number(summary.triangles.p95)} | ${number(summary.triangles.max)} |`,
    `| CPU-Zeit pro Bild (ms) | ${number(summary.cpuMs.p50, 1)} | ${number(summary.cpuMs.p95, 1)} | ${number(summary.cpuMs.max, 1)} |`,
    "",
    `Shader-Programme: ${result.programs.atIntro} im Menü, ${result.programs.atEnd} an der Karte.`,
    soundLine(result.sound),
    "",
    "| Budget | Wert | Grenze | Ergebnis |",
    "| --- | --- | --- | --- |",
    ...result.budget.map(
      (row) =>
        `| ${row.label.replace("zweiter Lauf", `Shooter ${HEAP_FROM}–${FLIGHT_SECONDS} s hochgerechnet`)} | ${number(row.value, row.id === "frameTime" || row.id === "heapGrowth" ? 1 : 0)} | ${number(row.limit)} | ${row.note === "heap" ? HEAP_VERDICT : verdict(row.ok)} |`,
    ),
  ];
  if (result.errors.length)
    lines.push("", `Fehler auf der Seite: ${result.errors.join("; ")}`);
  return lines.join("\n");
}
