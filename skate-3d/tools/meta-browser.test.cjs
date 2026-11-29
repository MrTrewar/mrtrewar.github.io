// Phase 7 part 1 in the browser (spec 12): a mission fulfilled in a run shows "MISSION ERFÜLLT"
// without covering the rider or the course ahead, the card counts it and the progress survives a
// reload; TEILEN takes the expected way in Chromium (file share, and the clipboard without Web
// Share); a second daily attempt rides beside the visible ghost of the first, under the countdown.
// node skate-3d/tools/meta-browser.test.cjs   (server on 4173 or TEST_URL)
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const puppeteer = require(process.env.PUPPETEER_MODULE || "puppeteer-core");
const { virtualClock, tutorialSeen } = require("./browser/side-helpers.cjs");

const base = process.env.TEST_URL || "http://127.0.0.1:4173/skate-3d/";
const chrome =
  process.env.CHROME_PATH ||
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const DESK = { width: 1440, height: 900, deviceScaleFactor: 1 };
const shots = process.env.SHOTS || "/tmp";
const tool = (file) => import(pathToFileURL(path.join(__dirname, file)).href);

async function open(browser, errors, query) {
  const { installPhase4Bot } = await tool("capture/phase4-bot.mjs");
  const page = await browser.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewport(DESK);
  await page.evaluateOnNewDocument(virtualClock);
  await page.evaluateOnNewDocument(tutorialSeen);
  await page.goto(`${base}?${query}`, { waitUntil: "networkidle0" });
  await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
  await page.evaluate(installPhase4Bot);
  await page.evaluate(() => window.advanceFrames(10));
  return page;
}

const toEnd = (page) =>
  page.evaluate(() => {
    window.crashSoon();
    return window.advanceUntil("r.state === 'over'", 60 * 60, 30);
  });

async function missionRun(browser, errors, checks) {
  const { coverIssues } = await tool("ui/checks.mjs");
  const page = await open(browser, errors, "angel=off&seed=3892833116");
  const listed = await page.$$eval("#mission-list li", (rows) => rows.length);
  assert.equal(listed, 3, "three missions before the run");
  await page.click("#start");
  const toast = await page.evaluate(() =>
    window.botUntil(
      "!document.getElementById('mission-toast').hidden",
      60 * 90,
    ),
  );
  assert.ok(toast.reached, JSON.stringify(toast));
  const facts = await page.evaluate(() => window.layoutFacts());
  const own = facts.panels.filter(
    (panel) => panel.selector === "#mission-toast",
  );
  assert.equal(own.length, 1);
  assert.deepEqual(
    coverIssues({ ...facts, panels: own }),
    [],
    "toast clear of the rider",
  );
  const label = await page.$eval(
    "#mission-toast-label",
    (node) => node.textContent,
  );
  assert.ok(label.length > 0);
  await page.screenshot({ path: `${shots}/jungle-meta-toast.png` });
  checks.push(
    `mission fulfilled in the run: "${label}", clear of the rider and the course ahead`,
  );
  assert.ok((await toEnd(page)).reached);
  const rows = await page.$$eval("#final-missions li", (items) =>
    items.map((item) => [
      item.dataset.mission,
      item.classList.contains("done"),
    ]),
  );
  assert.ok(
    rows.some(([, done]) => done),
    JSON.stringify(rows),
  );
  checks.push("the card lists the missions with what the run fulfilled");
  return { page, rows };
}

// Headless Chromium has navigator.share and canShare, but no share sheet: share() never settles.
// Only share() is replaced by a recorder; canShare and the PNG from the canvas are the browser's.
async function shareChecks(browser, page, checks) {
  await page.evaluate(() => {
    const share = async (data) => {
      window.sharedData = {
        files: (data.files || []).map((file) => [file.name, file.type, file.size]),
        text: data.text,
      };
    };
    Object.defineProperty(navigator, "share", { value: share, configurable: true });
  });
  await page.waitForFunction(
    async () => (await import("./ui/share.mjs")).sharedFile() !== null,
    { polling: 50 },
  );
  await page.click("#share");
  await page.waitForSelector("#share-status[data-route]", {
    timeout: 10000,
    polling: 50,
  });
  const route = await page.$eval("#share-status", (node) => node.dataset.route);
  const shared = await page.evaluate(() => window.sharedData);
  assert.equal(route, "file");
  assert.equal(shared.files.length, 1);
  assert.match(shared.files[0][0], /^jungle-ride-\d{4}-\d{2}-\d{2}\.png$/);
  assert.equal(shared.files[0][1], "image/png");
  assert.ok(shared.files[0][2] > 10000, JSON.stringify(shared));
  assert.equal(await page.$eval("#share-status", (node) => node.textContent), "Bildkarte geteilt.");
  checks.push(`TEILEN in Chromium: canShare accepts the PNG card (${shared.files[0][2]} bytes), route file`);
  await browser
    .defaultBrowserContext()
    .overridePermissions(new URL(base).origin, [
      "clipboard-read",
      "clipboard-write",
      "clipboard-sanitized-write",
    ]);
  await page.evaluate(() => {
    Object.defineProperty(navigator, "share", {
      value: undefined,
      configurable: true,
    });
  });
  await page.click("#share");
  await page.waitForFunction(
    () => document.getElementById("share-status").dataset.route === "clipboard",
    { timeout: 10000, polling: 50 },
  );
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(
    copied,
    /^JUNGLE RIDE · Endlos \d{4}-\d{2}-\d{2} · \d+ m · Etappe \d+ · beste Combo /,
  );
  assert.ok(copied.endsWith("\nhttps://wiegero.com/skate-3d/"), copied);
  checks.push(
    "without Web Share the text and link go to the clipboard, with a note on the card",
  );
}

async function progressKept(page, rows, checks) {
  await page.reload({ waitUntil: "networkidle0" });
  await page.waitForSelector("#start:not([disabled])");
  const stored = await page.evaluate(async () => {
    const { readMissionState } = await import("./meta/mission-store.mjs");
    return readMissionState(localStorage).progress;
  });
  const fulfilled = rows.filter(([, done]) => done).map(([id]) => id);
  const kept =
    stored.level === 1 || fulfilled.every((id) => stored.done.includes(id));
  assert.ok(kept, JSON.stringify({ stored, fulfilled }));
  checks.push(
    `mission progress survives a reload (sponsor level ${stored.level})`,
  );
}

async function dailyGhost(browser, errors, checks) {
  const page = await open(browser, errors, "angel=off");
  await page.click('[data-mode="daily"]');
  const countdown = await page.$eval(
    "#daily-countdown",
    (node) => node.textContent,
  );
  assert.match(countdown, /^NEU IN \d{2}:\d{2}:\d{2}$/);
  await page.click("#start");
  await page.evaluate(() => window.botUntil("r.distance > 260", 60 * 60));
  assert.ok((await toEnd(page)).reached);
  const first = await page.evaluate(() => window.inspect());
  assert.match(
    await page.$eval("#unlock-report", (node) => node.textContent),
    /Tages-Schatten/,
  );
  // crashSoon() stops the bot jumping; a fresh bot rides the second attempt.
  const { installPhase4Bot } = await tool("capture/phase4-bot.mjs");
  await page.evaluate(installPhase4Bot);
  await page.click("#retry");
  await page.evaluate(() => window.botUntil("r.time > 3", 60 * 10));
  const second = await page.evaluate(() => window.inspect());
  assert.equal(second.seed, first.seed, "same course on the second attempt");
  assert.equal(second.ghostVisible, true, JSON.stringify({ state: second.state, distance: second.distance, ticks: second.ticks, ghost: second.ghost }));
  assert.ok(
    second.ghost.entries > 0 && second.ghost.distance > 20,
    JSON.stringify(second.ghost),
  );
  assert.equal(
    second.ghost.ticks,
    second.ticks,
    "the ghost keeps step with the run",
  );
  await page.screenshot({ path: `${shots}/jungle-meta-ghost.png` });
  checks.push(
    `second daily attempt beside the ghost of the first (${countdown})`,
  );
}

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: chrome,
    args: ["--enable-webgl", "--ignore-gpu-blocklist"],
  });
  const errors = [];
  const checks = [];
  try {
    const { page, rows } = await missionRun(browser, errors, checks);
    await shareChecks(browser, page, checks);
    await progressKept(page, rows, checks);
    await dailyGhost(browser, errors, checks);
    assert.deepEqual(errors, []);
    console.log(JSON.stringify(checks, null, 2));
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
