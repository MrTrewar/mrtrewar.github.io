// Page helpers of audio-browser.test.cjs (phase 6): an instrumented AudioContext that counts
// contexts and started sources independently of the game, a game page on the virtual clock, and
// waits in real time (the audio clock is real, the frames are virtual).
const { virtualClock, tutorialSeen } = require("./side-helpers.cjs");

const base = process.env.TEST_URL || "http://127.0.0.1:4173/skate-3d/";
const chrome =
  process.env.CHROME_PATH ||
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const DESK = { width: 1440, height: 900, deviceScaleFactor: 1 };

// Runs in the page before any script: wraps AudioContext and every source's start().
function audioProbe() {
  const probe = {
    contexts: 0,
    starts: 0,
    live: 0,
    gesture: false,
    early: { contexts: 0, starts: 0 },
  };
  window.audioProbe = probe;
  for (const type of ["pointerdown", "keydown", "touchstart"])
    addEventListener(type, () => (probe.gesture = true), true);
  const Native = window.AudioContext;
  window.AudioContext = class extends Native {
    constructor(...args) {
      super(...args);
      probe.contexts++;
      if (!probe.gesture) probe.early.contexts++;
    }
  };
  window.webkitAudioContext = window.AudioContext;
  const start = AudioScheduledSourceNode.prototype.start;
  AudioScheduledSourceNode.prototype.start = function (...args) {
    probe.starts++;
    if (!probe.gesture) probe.early.starts++;
    probe.live++;
    this.addEventListener("ended", () => probe.live--, { once: true });
    return start.apply(this, args);
  };
}

async function open(browser, errors, query = "?angel=off&seed=3892833116") {
  const page = await browser.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewport(DESK);
  await page.evaluateOnNewDocument(virtualClock);
  await page.evaluateOnNewDocument(tutorialSeen);
  await page.evaluateOnNewDocument(audioProbe);
  await page.goto(base + query, { waitUntil: "networkidle0" });
  await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
  await page.evaluate(async () => {
    const main = await import("./app/main.mjs");
    const { session } = await import("./app/session.mjs");
    window.game = session;
    window.inspect = main.inspectGame;
    window.until = (test, limit) => {
      for (let i = 0; i < limit && !test(window.game); i++) advanceFrames(1);
      return window.game.state;
    };
    advanceFrames(10);
  });
  return page;
}

const audio = (page) => page.evaluate(() => inspect().audio);
const probe = (page) =>
  page.evaluate(() => ({ ...audioProbe, early: { ...audioProbe.early } }));
const frames = (page, count) => page.evaluate((n) => advanceFrames(n), count);
// Real time passes for the audio clock; a few frames let the game react.
async function wait(page, ms) {
  await frames(page, 2);
  await new Promise((resolve) => setTimeout(resolve, ms));
  await frames(page, 2);
}

module.exports = { audio, base, chrome, frames, open, probe, wait };
