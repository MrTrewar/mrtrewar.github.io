// Update checks of pwa-browser.test.cjs (phase 7 part 2): the server hands out sw.js with another
// version (the files on disk stay); the note appears on the start screen and the card, never in
// the run, the fall or the angel flight; NEU LADEN switches to the new version, the old jr- cache
// goes and a foreign cache stays; ?sw=off removes the worker and the jr- caches.
const assert = require("node:assert/strict");

const {
  RUN_QUERY,
  cacheNames,
  controlled,
  noticeShown,
  ready,
  sampleUntilCard,
  shot,
} = require("./pwa-helpers.cjs");

const NEXT_VERSION = "0a0b0c0d0e0f";
const FOREIGN = "fremd-test";
const noticeVisible = () => !document.getElementById("update-notice").hidden;

// Start, fall, angel flight and card: the note never shows before the card.
async function hiddenThroughRun(page) {
  await page.click("#start");
  const samples = await sampleUntilCard(page);
  const inRun = samples.filter((sample) => sample.state !== "over");
  const states = [...new Set(inRun.map((sample) => sample.state))];
  for (const state of ["playing", "crashing", "angel"])
    assert.ok(states.includes(state), `state ${state} seen`);
  assert.deepEqual(
    inRun.filter((sample) => sample.shown).map((sample) => sample.state),
    [],
    "note during the run",
  );
  assert.equal(samples.at(-1).state, "over");
}

// Polls in Node: waitForFunction would take the promise of an async check as true at once.
async function workerGone(page, timeout = 10000) {
  const until = Date.now() + timeout;
  while (Date.now() < until) {
    const gone = await page.evaluate(async () => {
      const registrations = await navigator.serviceWorker.getRegistrations();
      const names = await caches.keys();
      return (
        registrations.length === 0 &&
        !names.some((name) => name.startsWith("jr-"))
      );
    });
    if (gone) return true;
    await page.waitForTimeout(100);
  }
  return false;
}

async function updateChecks(page, base, server, version, shots) {
  assert.notEqual(version, NEXT_VERSION);
  await page.goto(`${base}?sw=on&${RUN_QUERY}`);
  await ready(page);
  await controlled(page);
  await page.evaluate(
    (name) =>
      caches
        .open(name)
        .then((cache) => cache.put("/fremd", new Response("fremd"))),
    FOREIGN,
  );
  assert.equal(await noticeShown(page), false, "no note without a new version");
  server.override("/skate-3d/sw.js", (text) =>
    text.replace(
      /const PRECACHE_VERSION = "[^"]*";/,
      `const PRECACHE_VERSION = "${NEXT_VERSION}";`,
    ),
  );
  await page.evaluate(async () =>
    (await navigator.serviceWorker.getRegistration()).update(),
  );
  await page.waitForFunction(noticeVisible, null, { timeout: 30000 });
  await shot(page, shots, "hinweis-start");
  await hiddenThroughRun(page);
  // The frame after the state change shows it.
  await page.waitForFunction(noticeVisible, null, { timeout: 2000 });
  await shot(page, shots, "hinweis-karte");
  await Promise.all([page.waitForEvent("load"), page.click("#update-reload")]);
  await ready(page);
  assert.equal(await noticeShown(page), false, "no note after the reload");
  assert.deepEqual(
    await cacheNames(page),
    [FOREIGN, `jr-${NEXT_VERSION}`].sort(),
  );
  server.override("/skate-3d/sw.js", null);
  await page.goto(`${base}?sw=off`);
  await ready(page);
  assert.equal(
    await workerGone(page),
    true,
    "?sw=off removes worker and caches",
  );
  assert.deepEqual(await cacheNames(page), [FOREIGN]);
}

module.exports = { updateChecks };
