// Home-screen app of phase 7 part 2 in the browser (spec 12), in a fresh profile against its own
// server on a free port (tools/pwa/test-server.mjs), so no worker reaches 127.0.0.1:4173:
// 0. without ?sw=on an automated browser registers no worker;
// 1. every file the page loads during start and a run is in the precache list, one jr- cache;
// 2. offline (network switched off) the game starts from the cache, a run rides, falls, flies as
//    the angel to the card and NOCHMAL starts the next one; ?world= and ?angel=off start too, and the legal pages open; the gym tracker does not;
// 3. home page, gym tracker and board load as without the worker and are not controlled by it;
// 4. tool pages and the modules they load come from the network, never from the cache;
// 5. a new version shows the note on the start screen and the card, never in the run; NEU LADEN
//    switches to it, old jr- caches go, foreign caches stay; ?sw=off removes worker and caches
//    (browser/pwa-update.cjs).
// node skate-3d/tools/pwa-browser.test.cjs [--shots <dir>]
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { parseArgs } = require("node:util");

const {
  RUN_QUERY,
  controlled,
  ready,
  rideUntil,
  shot,
} = require("./browser/pwa-helpers.cjs");
const { updateChecks } = require("./browser/pwa-update.cjs");

const tool = (file) => import(pathToFileURL(path.join(__dirname, file)).href);
const { values } = parseArgs({ options: { shots: { type: "string" } } });
const DESK = { width: 1440, height: 900 };
const GAME_PATH = "/skate-3d/";

// 0: an automated browser without ?sw=on registers nothing (suites, audit and perf tools read
// every file from the network).
async function automationStaysOff(browser, base) {
  const context = await browser.newContext({ viewport: DESK });
  const page = await context.newPage();
  await page.goto(`${base}?seed=3892833116`);
  await ready(page);
  await page.waitForTimeout(1000);
  const facts = await page.evaluate(async () => ({
    webdriver: navigator.webdriver,
    registrations: (await navigator.serviceWorker.getRegistrations()).length,
    caches: (await caches.keys()).length,
  }));
  assert.deepEqual(facts, { webdriver: true, registrations: 0, caches: 0 });
  await context.close();
}

// 1: the precache list against what the browser really fetched.
async function firstVisit(page, base, files, version) {
  const loaded = new Set();
  const origin = new URL(base).origin;
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.origin === origin && url.pathname.startsWith(GAME_PATH))
      loaded.add(url.pathname.slice(GAME_PATH.length));
  });
  await page.goto(`${base}?sw=on&${RUN_QUERY}`);
  await ready(page);
  assert.equal(await controlled(page), true, "worker controls the page");
  // Start, fall, angel flight, card: every part of the game has loaded what it needs.
  await page.click("#start");
  await rideUntil(page, "r.state === 'over'", 60000);
  const listed = new Set(files);
  const missing = [...loaded].filter(
    (file) => !listed.has(file) && !/^sw(-files)?\.js$/.test(file),
  );
  assert.deepEqual(missing, [], "loaded files missing from the precache list");
  const stored = await page.evaluate(async () => {
    const names = (await caches.keys()).filter((name) =>
      name.startsWith("jr-"),
    );
    const sizes = await Promise.all(
      names.map(
        async (name) => (await (await caches.open(name)).keys()).length,
      ),
    );
    return { names, sizes };
  });
  assert.deepEqual(stored.names, [`jr-${version}`]);
  assert.deepEqual(stored.sizes, [files.length]);
  return loaded.size;
}

// 2: network switched off, start and ride from the cache.
async function offline(context, page, base) {
  await context.setOffline(true);
  const response = await page.goto(`${base}?${RUN_QUERY}`);
  assert.equal(response.fromServiceWorker(), true);
  await ready(page);
  await shot(page, values.shots, "offline-start");
  await page.click("#start");
  await rideUntil(page, "r.state === 'playing' && r.distance > 10");
  await shot(page, values.shots, "offline-lauf");
  await rideUntil(page, "r.state === 'angel' && r.angel.time > 2", 30000);
  await shot(page, values.shots, "offline-engel");
  await rideUntil(page, "r.state === 'over'", 60000);
  await page.click("#retry");
  await rideUntil(page, "r.state === 'playing' && r.distance > 5");
  for (const query of ["?world=neon&seed=7", "?angel=off"]) {
    await page.goto(`${base}${query}`);
    await ready(page);
  }
  // Drafts are not shipped (tools/legal/build.mjs), so only the pages on disk.
  const shippedLegal = ["impressum.html", "datenschutz.html"].filter((file) =>
    require("node:fs").existsSync(require("node:path").join(__dirname, "..", file)),
  );
  for (const legal of shippedLegal) {
    const answer = await page.goto(`${base}${legal}`);
    assert.equal(answer.status(), 200, legal);
  }
  await assert.rejects(page.goto(`${new URL(base).origin}/gym-tracker/`));
  await context.setOffline(false);
}

// 3: the other pages of the site, compared with a context that never saw the worker.
async function siblings(browser, page, origin) {
  const fresh = await browser.newContext({ viewport: DESK });
  const plain = await fresh.newPage();
  for (const where of ["/gym-tracker/", "/board.html", "/"]) {
    const before = await plain.goto(`${origin}${where}`);
    const after = await page.goto(`${origin}${where}`);
    assert.equal(after.status(), before.status(), where);
    assert.equal(
      after.fromServiceWorker(),
      false,
      `${where} not from the worker`,
    );
    if (where === "/") {
      await page.waitForURL(/\/skate-3d\/$/);
      continue;
    }
    assert.equal(await page.title(), await plain.title(), where);
    const control = await page.evaluate(async () => ({
      controller: Boolean(navigator.serviceWorker.controller),
      scope: (await navigator.serviceWorker.getRegistration())?.scope ?? null,
    }));
    assert.deepEqual(control, { controller: false, scope: null }, where);
  }
  await fresh.close();
}

// 4: a tool page gets the module as it is on the server, the game the cached copy.
async function toolPages(page, base, server) {
  const marker = "// changed after the precache";
  server.override(
    `${GAME_PATH}audio/engine.mjs`,
    (text) => `${text}\n${marker}\n`,
  );
  await page.goto(`${base}?sw=on`);
  await ready(page);
  const fromGame = await page.evaluate(() =>
    fetch("audio/engine.mjs").then((answer) => answer.text()),
  );
  const lab = await page.goto(`${base}tools/audio/lab.html`);
  assert.equal(lab.status(), 200);
  assert.equal(lab.fromServiceWorker(), false);
  const fromLab = await page.evaluate(() =>
    fetch("../../audio/engine.mjs").then((answer) => answer.text()),
  );
  server.override(`${GAME_PATH}audio/engine.mjs`, null);
  assert.equal(fromGame.includes(marker), false, "game page uses the cache");
  assert.equal(fromLab.includes(marker), true, "tool page uses the network");
}

async function main() {
  const { launchBrowser } = await tool("browser/launch.mjs");
  const { startServer } = await tool("pwa/test-server.mjs");
  const { storedPrecache } = await tool("pwa/precache.mjs");
  const { files, version } = storedPrecache();
  const server = await startServer();
  const base = `${server.origin}${GAME_PATH}`;
  const browser = await launchBrowser();
  const errors = [];
  try {
    await automationStaysOff(browser, base);
    const context = await browser.newContext({ viewport: DESK });
    // The offline error page has no storage, so the script asks first.
    await context.addInitScript(() => {
      try {
        localStorage.setItem("jungle-ride:ride-v5:tutorial", "done");
      } catch {
        // chrome-error:// page of a failed offline navigation
      }
    });
    const page = await context.newPage();
    page.on("pageerror", (error) => errors.push(error.message));
    const count = await firstVisit(page, base, files, version);
    await offline(context, page, base);
    await siblings(browser, page, server.origin);
    await toolPages(page, base, server);
    await updateChecks(page, base, server, version, values.shots);
    await context.close();
    assert.deepEqual(errors, []);
    console.log(
      `PASS: ohne ?sw=on kein Worker; ${count} Dateien geladen, alle im Precache (${files.length}); offline Start und Lauf; Gym-Tracker, Board, Startseite unberührt; Werkzeug-Seiten vom Netz; Hinweis nur auf Startbildschirm und Karte; ?sw=off räumt auf.`,
    );
  } finally {
    await browser.close();
    await server.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
