// Page helpers of pwa-browser.test.cjs (phase 7 part 2): real time, no virtual clock, because the
// worker, the offline switch and the reload run outside the page.
const path = require("node:path");

// With this seed a run without input falls into the first gap after 1.4 s; the angel flight
// follows until the first hit, then the card.
const RUN_QUERY = "seed=3892833116";

const ready = (page) =>
  page.waitForSelector("#start:not([disabled])", { timeout: 30000 });

// What the next painted frame shows: read inside requestAnimationFrame, after the game loop's
// callback of that frame (a click that starts a run changes the state before the loop hides
// the note, but both happen before the paint).
const noticeShown = (page) =>
  page.evaluate(
    () =>
      new Promise((done) =>
        requestAnimationFrame(() => {
          const box = document.getElementById("update-notice");
          done(!box.hidden && getComputedStyle(box).display !== "none");
        }),
      ),
  );

const shot = (page, dir, name) =>
  dir ? page.screenshot({ path: path.join(dir, `${name}.png`) }) : null;

// True once a service worker controls the page (sw.js claims the page on its first activation).
function controlled(page) {
  return page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (navigator.serviceWorker.controller) return true;
    return new Promise((done) =>
      navigator.serviceWorker.addEventListener(
        "controllerchange",
        () => done(true),
        { once: true },
      ),
    );
  });
}

// Waits until the condition on inspectGame() (as `r`) holds. The predicate must be synchronous
// (an async one returns a promise, which counts as true at once).
async function rideUntil(page, condition, timeout = 40000) {
  await page.evaluate(async () => {
    window.jrInspect = (await import("./app/main.mjs")).inspectGame;
  });
  await page.waitForFunction(
    (source) => new Function("r", `return ${source}`)(window.jrInspect()),
    condition,
    { timeout, polling: 100 },
  );
}

// One sample per painted frame until the card (or the time limit): game state and whether the
// note shows.
async function sampleUntilCard(page, timeout = 60000) {
  await rideUntil(page, "true");
  return page.evaluate(
    (limit) =>
      new Promise((done) => {
        const samples = [];
        const started = performance.now();
        const step = () => {
          const box = document.getElementById("update-notice");
          const state = window.jrInspect().state;
          samples.push({
            state,
            shown: !box.hidden && getComputedStyle(box).display !== "none",
          });
          if (state === "over" || performance.now() - started > limit)
            done(samples);
          else requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }),
    timeout,
  );
}

function cacheNames(page) {
  return page.evaluate(async () => (await caches.keys()).sort());
}

module.exports = {
  RUN_QUERY,
  cacheNames,
  controlled,
  noticeShown,
  ready,
  rideUntil,
  sampleUntilCard,
  shot,
};
