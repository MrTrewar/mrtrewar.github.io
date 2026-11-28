// Service worker of Jungle Ride (phase 7 part 2, spec 12). Scope /skate-3d/ only: the gym
// tracker, the shared board and the home page lie outside and are never touched.
// - install: fetches every file of the game (list in sw-files.js, written with the version below
//   by tools/pwa/precache.mjs) past the HTTP cache and keeps it in the cache "jr-<version>"; only
//   answers of this origin with status 200 are kept, otherwise the install fails.
// - activate: deletes the older "jr-" caches of this worker, never caches of other names.
// - fetch: listed files come from the cache (the page reads ?seed=, ?world= etc. itself, so the
//   query does not matter); everything else, and every request of a page under tools/, goes to
//   the network as if there were no worker.
// - message "jr-skip-waiting": the page asks for the new version (only outside a run).
const PRECACHE_VERSION = "1dce39205b47";
importScripts(`./sw-files.js?v=${PRECACHE_VERSION}`);

const CACHE_PREFIX = "jr-";
const CACHE_NAME = `${CACHE_PREFIX}${PRECACHE_VERSION}`;
const SKIP_WAITING = "jr-skip-waiting";
const FILES = new Set(self.JR_PRECACHE_FILES);
const BYPASS = ["tools/"];

const scope = () => self.registration.scope;
const cacheKey = (path) => new URL(path, scope()).href;

// Path of a URL of this origin relative to the scope, or null outside it.
function scopedPath(url) {
  const base = new URL(scope());
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname))
    return null;
  return url.pathname.slice(base.pathname.length);
}

const isBypassed = (path) => BYPASS.some((prefix) => path.startsWith(prefix));

const keepable = (response) =>
  response.status === 200 &&
  response.type === "basic" &&
  !response.redirected &&
  new URL(response.url).origin === self.location.origin;

async function storeFile(cache, path) {
  const response = await fetch(cacheKey(path), {
    cache: "reload",
    credentials: "same-origin",
  });
  if (!keepable(response))
    throw new Error(`Precache ${path || "./"}: ${response.status}`);
  await cache.put(cacheKey(path), response);
}

async function precache() {
  const cache = await caches.open(CACHE_NAME);
  try {
    await Promise.all([...FILES].map((path) => storeFile(cache, path)));
  } catch (error) {
    await caches.delete(CACHE_NAME);
    throw error;
  }
}

async function dropOldCaches() {
  const names = await caches.keys();
  const old = names.filter(
    (name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME,
  );
  await Promise.all(old.map((name) => caches.delete(name)));
}

// Pages under tools/ (audio lab, likeness page) load game modules; they always get the files
// from the network, so a measurement never runs on a stale copy.
async function fromToolPage(clientId) {
  if (!clientId) return false;
  const client = await self.clients.get(clientId);
  if (!client) return false;
  const path = scopedPath(new URL(client.url));
  return path !== null && isBypassed(path);
}

async function answer(event, path) {
  if (await fromToolPage(event.clientId)) return fetch(event.request);
  const cache = await caches.open(CACHE_NAME);
  const hit = await cache.match(cacheKey(path));
  return hit || fetch(event.request);
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(dropOldCaches().then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const path = scopedPath(new URL(request.url));
  if (path === null || isBypassed(path) || !FILES.has(path)) return;
  event.respondWith(answer(event, path));
});

self.addEventListener("message", (event) => {
  if (event.data?.type === SKIP_WAITING) self.skipWaiting();
});
