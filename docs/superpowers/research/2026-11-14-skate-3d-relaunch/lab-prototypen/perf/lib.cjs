// Shared harness: headless Chrome launch, page setup, driver install, statistics helpers.
const fs = require("node:fs");
const path = require("node:path");
const {
  chromium,
} = require("/Users/gerorawert/.npm/_npx/9833c18b2d85bc59/node_modules/playwright-core");

const BASE_URL = process.env.PERF_URL || "http://127.0.0.1:4173/skate-3d/";
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const OUT_DIR = path.join(__dirname, "out");
const HOOKS = path.join(__dirname, "page-hooks.js");
const VIEWPORTS = {
  desktop: { width: 1440, height: 900, deviceScaleFactor: 1, touch: false },
  phoneLandscape: {
    width: 844,
    height: 390,
    deviceScaleFactor: 3,
    touch: true,
  },
  phonePortrait: { width: 390, height: 844, deviceScaleFactor: 3, touch: true },
};
const STATE = {
  loading: 0,
  intro: 1,
  playing: 2,
  crashing: 3,
  over: 4,
  paused: 5,
  error: 6,
};
const LEVEL_NAMES = ["jungle", "city", "egypt"];

fs.mkdirSync(OUT_DIR, { recursive: true });
const log = (...parts) => process.stdout.write(parts.join(" ") + "\n");
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function launch() {
  return chromium.launch({
    headless: true,
    executablePath: CHROME,
    args: [
      "--enable-webgl",
      "--ignore-gpu-blocklist",
      "--use-angle=metal",
      "--enable-precise-memory-info",
    ],
  });
}

// Opens the game in a fresh context. config: { gl, dom, longFrames } instrumentation tiers.
async function openGame(browser, viewportName, config = {}, throttle = 1) {
  const viewport = VIEWPORTS[viewportName];
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: viewport.deviceScaleFactor,
    hasTouch: viewport.touch,
    isMobile: viewport.touch,
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.addInitScript(`window.__perfConfig = ${JSON.stringify(config)};`);
  await page.addInitScript({ path: path.join(__dirname, "page-counters.js") });
  await page.addInitScript({ path: HOOKS });
  const cdp = await context.newCDPSession(page);
  await cdp.send("Performance.enable");
  await page.goto(BASE_URL + "?v=perf", { waitUntil: "networkidle" });
  await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
  await page.evaluate(async () => {
    const perf = window.__perf;
    perf.planJump = (await import("./tools/course-driver.mjs")).planJump;
    perf.inspect = (await import("./game.js")).inspectGame;
    perf.postInstalled = true;
    requestAnimationFrame(perf.post);
  });
  if (throttle !== 1)
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: throttle });
  await page.waitForTimeout(500);
  return { context, page, cdp, errors, viewportName, throttle };
}

async function startRun(
  page,
  { record = true, restart = false, daily = false } = {},
) {
  await page.evaluate(
    ({ record, restart, daily }) => {
      const perf = window.__perf;
      if (daily) document.querySelector('[data-mode="daily"]').click();
      perf.auto.restart = restart;
      perf.botOn = true;
      perf.recording = record;
      document.getElementById("start").click();
    },
    { record, restart, daily },
  );
}

async function metrics(cdp) {
  const { metrics: list } = await cdp.send("Performance.getMetrics");
  return Object.fromEntries(list.map((entry) => [entry.name, entry.value]));
}
const metricDelta = (before, after) =>
  Object.fromEntries(
    Object.keys(after).map((key) => [key, after[key] - before[key]]),
  );

// Pulls the per-frame table out of the page as an array of row objects.
async function frames(page, from = 0) {
  const { columns, flat } = await page.evaluate(
    (start) => ({
      columns: window.__perf.columns,
      flat: window.__perf.export(start),
    }),
    from,
  );
  const rows = [];
  for (let offset = 0; offset < flat.length; offset += columns.length) {
    const row = {};
    columns.forEach((name, index) => {
      row[name] = flat[offset + index];
    });
    row.gameMs = row.postStart - row.preEnd;
    row.botMs = row.preEnd - row.preStart;
    rows.push(row);
  }
  for (let i = 1; i < rows.length; i++)
    rows[i].delta = rows[i].t - rows[i - 1].t;
  return rows;
}

function quantile(sorted, q) {
  if (!sorted.length) return NaN;
  const position = (sorted.length - 1) * q,
    low = Math.floor(position),
    high = Math.ceil(position);
  return sorted[low] + (sorted[high] - sorted[low]) * (position - low);
}
function distribution(values) {
  const sorted = values
    .filter(Number.isFinite)
    .slice()
    .sort((a, b) => a - b);
  const sum = sorted.reduce((total, value) => total + value, 0);
  return {
    n: sorted.length,
    mean: sum / sorted.length,
    p50: quantile(sorted, 0.5),
    p95: quantile(sorted, 0.95),
    p99: quantile(sorted, 0.99),
    max: sorted[sorted.length - 1],
    min: sorted[0],
  };
}
const share = (values, limit) =>
  values.filter((value) => value > limit).length / Math.max(1, values.length);
const round = (value, digits = 2) =>
  Number.isFinite(value) ? Number(value.toFixed(digits)) : value;
const roundAll = (object, digits = 2) =>
  Object.fromEntries(
    Object.entries(object).map(([key, value]) => [
      key,
      typeof value === "number" ? round(value, digits) : value,
    ]),
  );

function save(name, data) {
  const file = path.join(OUT_DIR, name);
  fs.writeFileSync(
    file,
    typeof data === "string" ? data : JSON.stringify(data, null, 1),
  );
  return file;
}

module.exports = {
  BASE_URL,
  OUT_DIR,
  VIEWPORTS,
  STATE,
  LEVEL_NAMES,
  log,
  sleep,
  launch,
  openGame,
  startRun,
  metrics,
  metricDelta,
  frames,
  quantile,
  distribution,
  share,
  round,
  roundAll,
  save,
};
