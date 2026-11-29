// Service worker of phase 7 part 2 (spec 12), run in a VM with stand-ins for the browser's
// caches, clients and fetch (tools/pwa/fake-worker.mjs).
import assert from "node:assert/strict";
import test from "node:test";

import { ORIGIN, SCOPE, answerFor, loadWorker } from "./pwa/fake-worker.mjs";
import { storedPrecache } from "./pwa/precache.mjs";

const { version, files } = storedPrecache();
const CACHE = `jr-${version}`;

async function installed(options = {}) {
  const worker = loadWorker(options);
  await worker.lifecycle("install");
  return worker;
}

test("install keeps every listed file in the cache jr-<version>", async () => {
  const worker = await installed();
  const cache = worker.caches.store.get(CACHE);
  assert.equal(cache.entries.size, files.length);
  assert.ok(cache.entries.has(SCOPE));
  assert.ok(cache.entries.has(`${SCOPE}app/main.mjs`));
});

test("install fetches past the HTTP cache", async () => {
  const worker = await installed();
  assert.ok(worker.fetched.every(({ init }) => init.cache === "reload"));
});

test("install fails and leaves no cache when one file is missing", async () => {
  const worker = loadWorker({
    network: (url) =>
      answerFor(url, url.endsWith("app/main.mjs") ? { status: 404 } : {}),
  });
  await assert.rejects(worker.lifecycle("install"), /app\/main\.mjs: 404/);
  assert.equal(worker.caches.store.has(CACHE), false);
});

test("install refuses a redirected answer", async () => {
  const worker = loadWorker({
    network: (url) => answerFor(url, { redirected: true }),
  });
  await assert.rejects(worker.lifecycle("install"));
});

test("install refuses an answer from another origin", async () => {
  const worker = loadWorker({
    network: (url) =>
      answerFor(url, { type: "opaque", url: "https://example.com/x.mjs" }),
  });
  await assert.rejects(worker.lifecycle("install"));
});

test("activate deletes older jr- caches and keeps every other cache", async () => {
  const foreign = ["gym-tracker-v3", "workbox-precache-v2", "jrx-1", "board"];
  const worker = loadWorker({ cacheNames: ["jr-0123456789ab", ...foreign] });
  await worker.lifecycle("install");
  await worker.lifecycle("activate");
  assert.deepEqual(
    (await worker.caches.keys()).sort(),
    [...foreign, CACHE].sort(),
  );
});

test("activate takes over the open game pages", async () => {
  const worker = await installed();
  await worker.lifecycle("activate");
  assert.equal(worker.calls.claim, 1);
});

test("a listed module comes from the cache", async () => {
  const worker = await installed({
    network: (url) => ({ ...answerFor(url), body: `cache:${url}` }),
  });
  worker.fetched.length = 0;
  const answer = await worker.request(`${SCOPE}app/main.mjs`);
  assert.equal(answer.body, `cache:${SCOPE}app/main.mjs`);
  assert.equal(worker.fetched.length, 0);
});

test("the game page with ?seed= and ?world= comes from the cached scope entry", async () => {
  const worker = await installed();
  worker.fetched.length = 0;
  for (const query of [
    "?seed=3892833116",
    "?world=neon",
    "?angel=off&seed=5",
  ]) {
    const answer = await worker.request(`${SCOPE}${query}`);
    assert.equal(answer.url, SCOPE);
  }
  assert.equal(worker.fetched.length, 0);
});

test("pages outside /skate-3d/ are left to the browser", async () => {
  const worker = await installed();
  for (const url of [
    `${ORIGIN}/`,
    `${ORIGIN}/index.html`,
    `${ORIGIN}/board.html`,
    `${ORIGIN}/gym-tracker/`,
    `${ORIGIN}/gym-tracker/app.js`,
    `${ORIGIN}/manifest.json`,
    `${ORIGIN}/skate-3d-old/index.html`,
  ])
    assert.equal(await worker.request(url), null, url);
});

test("tool pages under tools/ are left to the browser", async () => {
  const worker = await installed();
  for (const url of [
    `${SCOPE}tools/audio/lab.html`,
    `${SCOPE}tools/course-driver.mjs`,
  ])
    assert.equal(await worker.request(url), null, url);
});

test("a game module loaded by a tool page comes from the network", async () => {
  const lab = `${SCOPE}tools/audio/lab.html`;
  const worker = await installed({ clients: { lab } });
  worker.fetched.length = 0;
  const answer = await worker.request(`${SCOPE}audio/engine.mjs`, {
    clientId: "lab",
  });
  assert.equal(answer.body, `network:${SCOPE}audio/engine.mjs`);
  assert.equal(worker.fetched.length, 1);
});

test("other origins, writes and unlisted files are left to the browser", async () => {
  const worker = await installed();
  assert.equal(
    await worker.request("https://example.com/skate-3d/app/main.mjs"),
    null,
  );
  assert.equal(
    await worker.request(`${SCOPE}app/main.mjs`, { method: "POST" }),
    null,
  );
  assert.equal(await worker.request(`${SCOPE}README.md`), null);
  assert.equal(await worker.request(`${SCOPE}assets/og-image.png`), null);
});

test("the page's skip-waiting message activates the new version", async () => {
  const worker = await installed();
  worker.message({ type: "jr-skip-waiting" });
  assert.equal(worker.calls.skipWaiting, 1);
});

test("other messages do not activate the new version", async () => {
  const worker = await installed();
  worker.message({ type: "hello" });
  worker.message(null);
  assert.equal(worker.calls.skipWaiting, 0);
});

test("cached answers are the stored responses, not new fetches", async () => {
  const worker = await installed();
  const stored = worker.caches.store
    .get(CACHE)
    .entries.get(`${SCOPE}index.html`);
  worker.fetched.length = 0;
  const answer = await worker.request(`${SCOPE}index.html?seed=1`);
  assert.equal(answer, stored);
  assert.equal(worker.fetched.length, 0);
});
