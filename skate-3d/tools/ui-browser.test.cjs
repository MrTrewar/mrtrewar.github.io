// Phase 4 part 2 in the browser (spec 10): the "Erste Line" played through by reading only the key
// cue over the rider, not shown again afterwards; a fall restarts the lesson; pause → 3-2-1 →
// run by key and by touch; a key bound in the settings works in the game.
// node skate-3d/tools/ui-browser.test.cjs   (server on 4173 or TEST_URL)
const assert = require("node:assert/strict");
const puppeteer = require(process.env.PUPPETEER_MODULE || "puppeteer-core");
const { virtualClock, tutorialSeen } = require("./browser/side-helpers.cjs");
const { cuePlayer } = require("./browser/cue-player.cjs");

const base = process.env.TEST_URL || "http://127.0.0.1:4173/skate-3d/";
const chrome =
  process.env.CHROME_PATH ||
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const DESK = { width: 1440, height: 900, deviceScaleFactor: 1 };
const LAND = {
  width: 844,
  height: 390,
  deviceScaleFactor: 1,
  isMobile: true,
  hasTouch: true,
};
const COUNTDOWN_FRAMES = 108;

async function open(browser, viewport, errors, { seen = true } = {}) {
  const page = await browser.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewport(viewport);
  await page.evaluateOnNewDocument(virtualClock);
  if (seen) await page.evaluateOnNewDocument(tutorialSeen);
  await page.goto(base + "?angel=off&seed=3892833116", {
    waitUntil: "networkidle0",
  });
  await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
  await page.evaluate(async () => {
    const { session } = await import("./app/session.mjs");
    window.game = session;
    advanceFrames(10);
  });
  return page;
}

const state = (page) => page.evaluate(() => game.state);
const frames = (page, count) => page.evaluate((n) => advanceFrames(n), count);

async function tutorialRuns(browser, errors, checks) {
  const page = await open(browser, DESK, errors, { seen: false });
  assert.equal(
    await page.$eval("#start-label", (e) => e.textContent),
    "ERSTE LINE STARTEN",
  );
  await page.click("#start");
  assert.ok(
    await page.evaluate(() => Boolean(game.tutorial)),
    "first run is the tutorial",
  );
  const played = await page.evaluate(cuePlayer, 90 * 60);
  assert.equal(played.state, "finished", JSON.stringify(played));
  assert.ok(
    played.seconds > 40 && played.seconds < 80,
    `tutorial took ${played.seconds} s`,
  );
  for (const cue of [
    "hop",
    "push",
    "hop-push",
    "brake",
    "hop-brake",
    "jump",
    "flip",
    "release",
  ])
    assert.ok(played.cues.includes(cue), `cue ${cue} shown: ${played.cues}`);
  assert.equal(played.restarts, 0, "cue player rides without a fall");
  assert.equal(await page.$eval("#tutorial-done", (e) => e.hidden), false);
  assert.equal(
    await page.evaluate(() => document.activeElement.id),
    "tutorial-start",
  );
  const stored = await page.evaluate(() => ({
    done: localStorage.getItem("jungle-ride:ride-v5:tutorial"),
    records: Object.keys(localStorage).filter((key) =>
      key.startsWith("jungle-ride-3d"),
    ),
  }));
  assert.equal(stored.done, "done");
  assert.deepEqual(stored.records, [], "tutorial runs never write records");
  await page.keyboard.press("Enter");
  await frames(page, 5);
  assert.equal(await state(page), "playing");
  assert.equal(await page.evaluate(() => game.tutorial), null);
  await page.reload({ waitUntil: "networkidle0" });
  await page.waitForSelector("#start:not([disabled])");
  assert.equal(
    await page.$eval("#start-label", (e) => e.textContent),
    "LOSFAHREN",
  );
  await page.evaluate(async () => {
    window.game = (await import("./app/session.mjs")).session;
  });
  await page.click("#start");
  await frames(page, 5);
  assert.equal(
    await page.evaluate(() => game.tutorial),
    null,
    "not shown automatically again",
  );
  await page.close();
  checks.push(
    `Erste Line played from the cues alone in ${played.seconds} s, then real runs; not shown again`,
  );
}

// Phase 5 (2026-11-22): the jump and push lessons get through from the cues alone with a reaction
// of 0.1, 0.3 and 0.45 s (before: 0.15 to 0.25 s), without a fall.
async function pushLessonReactions(browser, errors, checks) {
  const results = [];
  for (const reaction of [6, 18, 27]) {
    // Own context: the first run of a fresh browser is the tutorial again.
    const context = await browser.createBrowserContext();
    const page = await open(context, DESK, errors, { seen: false });
    await page.click("#start");
    const played = await page.evaluate(cuePlayer, 60 * 60, null, reaction, 2);
    const lesson = await page.evaluate(() => game.tutorial?.lesson);
    assert.equal(played.restarts, 0, `reaction ${reaction} frames: ${JSON.stringify(played)}`);
    assert.equal(lesson, 2, `reaction ${reaction} frames reached lesson ${lesson}`);
    assert.ok(played.cues.includes("hop-push"), played.cues.join());
    results.push(`${(reaction / 60).toFixed(2)} s: ${played.seconds} s`);
    await context.close();
  }
  checks.push(`jump and push lessons from the cues without a fall: ${results.join(", ")}`);
}

async function fallRestartsLesson(browser, errors, checks) {
  const page = await open(browser, DESK, errors);
  await page.click("#tutorial-toggle");
  const result = await page.evaluate(() => {
    let crashed = null;
    for (let i = 0; i < 900; i++) {
      advanceFrames(1);
      if (crashed === null && game.state === "crashing") crashed = i;
      if (crashed !== null && game.state === "playing")
        return {
          after: (i - crashed) / 60,
          lesson: game.tutorial.lesson,
          text: document.getElementById("tutorial-text").textContent,
          card: document.getElementById("end").hidden,
        };
    }
    return null;
  });
  assert.ok(result && result.after <= 1, JSON.stringify(result));
  assert.equal(result.lesson, 0);
  assert.match(result.text, /^NOCHMAL/);
  assert.equal(result.card, true, "no result card in the tutorial");
  await page.click("#tutorial-skip");
  await frames(page, 2);
  assert.equal(await page.evaluate(() => game.tutorial), null);
  assert.equal(await state(page), "playing");
  await page.close();
  checks.push(
    "menu starts the Erste Line; a fall restarts the lesson within 1 s; skip",
  );
}

async function pauseCountsDown(page, press) {
  await frames(page, 30);
  await press("pause");
  assert.equal(await state(page), "paused");
  const before = await page.evaluate(() => game.run.distance);
  await press("resume");
  assert.equal(await page.$eval("#countdown", (e) => e.hidden), false);
  const counts = await page.evaluate((total) => {
    const seen = [];
    for (let i = 0; i < total - 2; i++) {
      advanceFrames(1);
      const value = document.getElementById("countdown-value").textContent;
      if (seen.at(-1) !== value) seen.push(value);
    }
    return seen;
  }, COUNTDOWN_FRAMES);
  assert.deepEqual(counts, ["3", "2", "1"]);
  assert.equal(
    await page.evaluate(() => game.run.distance),
    before,
    "world waits",
  );
  await frames(page, 4);
  assert.equal(await state(page), "playing");
  assert.equal(await page.$eval("#countdown", (e) => e.hidden), true);
  assert.ok((await page.evaluate(() => game.run.distance)) > before);
}

async function pauseFlow(browser, errors, checks) {
  const page = await open(browser, DESK, errors);
  await page.click("#start");
  const key = (name) => page.keyboard.press(name === "pause" ? "p" : "Escape");
  await pauseCountsDown(page, key);
  // P during the 3-2-1 goes back to the pause dialog; a hidden tab pauses too.
  await page.keyboard.press("p");
  await page.keyboard.press("p");
  await frames(page, 20);
  await page.keyboard.press("p");
  assert.equal(await page.$eval("#pause-panel", (e) => e.hidden), false);
  assert.equal(await page.evaluate(() => game.countdown), null);
  await page.close();
  const touch = await open(browser, LAND, errors);
  await touch.tap("#start");
  await pauseCountsDown(touch, (name) =>
    touch.tap(name === "pause" ? "#pause" : "#resume"),
  );
  await touch.close();
  checks.push(
    "pause → 3-2-1 → run by key (P, Escape) and by touch; P during the count pauses again",
  );
}

async function reboundKey(browser, errors, checks) {
  const page = await open(browser, DESK, errors);
  await page.click("#settings-open");
  assert.equal(
    await page.evaluate(() => document.activeElement.id),
    "set-sound",
  );
  await page.click('[data-bind-action="push"][data-bind-slot="0"]');
  await page.keyboard.press("KeyL");
  assert.equal(
    await page.$eval(
      '[data-bind-action="push"][data-bind-slot="0"]',
      (e) => e.textContent,
    ),
    "L",
  );
  await page.keyboard.press("Escape");
  assert.equal(await page.$eval("#settings-detail", (e) => e.hidden), true);
  assert.equal(
    await page.evaluate(() => document.activeElement.id),
    "settings-open",
  );
  assert.match(await page.$eval("#quick-help", (e) => e.textContent), /L/);
  await page.click("#start");
  await frames(page, 20);
  await page.keyboard.down("KeyL");
  await frames(page, 10);
  const pushed = await page.evaluate(() => game.run.held.push);
  await page.keyboard.up("KeyL");
  assert.equal(pushed, true, "L pushes after rebinding");
  await page.keyboard.down("KeyD");
  await frames(page, 2);
  assert.equal(
    await page.evaluate(() => game.run.held.push),
    false,
    "D no longer pushes",
  );
  await page.keyboard.up("KeyD");
  await page.close();
  checks.push(
    "push rebound to L in the settings works in the game, D no longer pushes",
  );
}

(async () => {
  const browser = await puppeteer.launch({
    executablePath: chrome,
    headless: true,
    args: ["--enable-webgl", "--ignore-gpu-blocklist", "--use-angle=metal"],
  });
  const errors = [];
  const checks = [];
  try {
    await tutorialRuns(browser, errors, checks);
    await pushLessonReactions(browser, errors, checks);
    await fallRestartsLesson(browser, errors, checks);
    await pauseFlow(browser, errors, checks);
    await reboundKey(browser, errors, checks);
    assert.deepEqual(errors, []);
    process.stdout.write(`PASS ${JSON.stringify(checks, null, 2)}\n`);
  } finally {
    await browser.close();
  }
})().catch((error) => {
  process.stderr.write(`${error.stack}\n`);
  process.exit(1);
});
