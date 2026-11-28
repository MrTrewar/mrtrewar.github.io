// Registration of the service worker from the game page (app/service-worker.mjs): only on https and
// the local machine, off in automated browsers unless ?sw=on, ?sw=off removes it; a refused
// worker never breaks the game. navigator.serviceWorker, registrations and caches are stand-ins.
import assert from "node:assert/strict";
import test from "node:test";

import {
  WORKER_SCOPE,
  applyUpdate,
  removeWorker,
  startServiceWorker,
  updateChecker,
  watchForUpdates,
  workerAllowed,
  workerWanted,
} from "../app/service-worker.mjs";

const at = (href) => {
  const url = new URL(href);
  return { protocol: url.protocol, hostname: url.hostname, search: url.search };
};

class FakeTarget {
  constructor(fields = {}) {
    Object.assign(this, fields);
    this.listeners = [];
  }

  addEventListener(type, listener) {
    this.listeners.push({ type, listener });
  }

  emit(type) {
    for (const entry of this.listeners.filter((item) => item.type === type))
      entry.listener();
  }
}

function container({ register } = {}) {
  const calls = [];
  const fake = new FakeTarget({
    controller: null,
    register: async (url, options) => {
      calls.push({ url, options });
      if (register) return register();
      return new FakeTarget({ waiting: null, installing: null });
    },
  });
  return { fake, calls };
}

const start = (href, navigator) =>
  startServiceWorker({
    location: at(href),
    navigator,
    caches: undefined,
    onUpdate: () => undefined,
  });

test("https and the local machine may run the worker", () => {
  for (const href of [
    "https://wiegero.com/skate-3d/",
    "http://localhost:4173/skate-3d/",
    "http://127.0.0.1:4173/skate-3d/",
  ])
    assert.equal(workerAllowed(at(href)), true, href);
});

test("plain http in the LAN or on the web may not", () => {
  for (const href of [
    "http://192.168.178.20:4173/skate-3d/",
    "http://wiegero.com/skate-3d/",
  ])
    assert.equal(workerAllowed(at(href)), false, href);
});

test("automated browsers run without the worker", () => {
  assert.equal(
    workerWanted(at("http://127.0.0.1:4173/skate-3d/?seed=3"), true),
    false,
  );
});

test("?sw=on turns the worker on in an automated browser", () => {
  assert.equal(
    workerWanted(at("http://127.0.0.1:4173/skate-3d/?sw=on"), true),
    true,
  );
});

test("?sw=off keeps the worker off for players too", () => {
  assert.equal(
    workerWanted(at("https://wiegero.com/skate-3d/?sw=off"), false),
    false,
  );
});

test("the game registers sw.js for /skate-3d/ past the HTTP cache", async () => {
  const { fake, calls } = container();
  await start("https://wiegero.com/skate-3d/", { serviceWorker: fake });
  assert.equal(calls.length, 1);
  assert.match(calls[0].url, /\/skate-3d\/sw\.js$/);
  assert.equal(calls[0].options.scope, WORKER_SCOPE.href);
  assert.match(calls[0].options.scope, /\/skate-3d\/$/);
  assert.equal(calls[0].options.updateViaCache, "none");
});

test("on http in the LAN nothing is registered and nothing throws", async () => {
  const { fake, calls } = container();
  const result = await start("http://192.168.178.20:4173/skate-3d/", {
    serviceWorker: fake,
  });
  assert.equal(result, null);
  assert.equal(calls.length, 0);
});

test("a refused registration resolves to null", async () => {
  const { fake } = container({
    register: () =>
      Promise.reject(new DOMException("insecure", "SecurityError")),
  });
  assert.equal(
    await start("https://wiegero.com/skate-3d/", { serviceWorker: fake }),
    null,
  );
});

test("a browser without service workers runs the game without one", async () => {
  assert.equal(await start("https://wiegero.com/skate-3d/", {}), null);
});

test("a navigator that throws on serviceWorker does not stop the game", async () => {
  const navigator = {
    get serviceWorker() {
      throw new DOMException("blocked", "SecurityError");
    },
  };
  assert.equal(await start("https://wiegero.com/skate-3d/", navigator), null);
});

test("?sw=off removes only this game's worker and jr- caches", async () => {
  const removed = [];
  const registration = (scope) => ({
    scope,
    unregister: async () => removed.push(scope),
  });
  const names = ["jr-0123456789ab", "jr-ffffffffffff", "gym-v2", "jrx"];
  const caches = {
    keys: async () => names,
    delete: async (name) => removed.push(name),
  };
  const serviceWorker = {
    getRegistrations: async () => [
      registration(WORKER_SCOPE.href),
      registration("https://wiegero.com/gym-tracker/"),
    ],
  };
  await removeWorker(serviceWorker, caches);
  assert.deepEqual(removed, [
    WORKER_SCOPE.href,
    "jr-0123456789ab",
    "jr-ffffffffffff",
  ]);
});

test("a version waiting at load time is offered", () => {
  const offered = [];
  const waiting = new FakeTarget({ state: "installed" });
  const registration = new FakeTarget({ waiting });
  watchForUpdates(registration, { controller: {} }, (worker) =>
    offered.push(worker),
  );
  assert.deepEqual(offered, [waiting]);
});

test("a version installed in the background is offered", () => {
  const offered = [];
  const installing = new FakeTarget({ state: "installing" });
  const registration = new FakeTarget({ waiting: null, installing });
  watchForUpdates(registration, { controller: {} }, (worker) =>
    offered.push(worker),
  );
  registration.emit("updatefound");
  installing.state = "installed";
  installing.emit("statechange");
  assert.deepEqual(offered, [installing]);
});

test("the first install offers no reload", () => {
  const offered = [];
  const installing = new FakeTarget({ state: "installed" });
  const registration = new FakeTarget({ waiting: null, installing });
  watchForUpdates(registration, { controller: null }, (worker) =>
    offered.push(worker),
  );
  registration.emit("updatefound");
  installing.emit("statechange");
  assert.deepEqual(offered, []);
});

test("the reload waits until the new version is in charge", () => {
  const events = [];
  const worker = { postMessage: (message) => events.push(message.type) };
  const serviceWorker = new FakeTarget();
  applyUpdate(worker, serviceWorker, () => events.push("reload"));
  assert.deepEqual(events, ["jr-skip-waiting"]);
  serviceWorker.emit("controllerchange");
  assert.deepEqual(events, ["jr-skip-waiting", "reload"]);
});

test("an open tab asks for a new version at most once an hour", () => {
  const clock = { now: 0 };
  const asked = [];
  const registration = { update: async () => asked.push(clock.now) };
  const check = updateChecker(registration, () => clock.now);
  for (const minute of [10, 59, 61, 90, 125]) {
    clock.now = minute * 60 * 1000;
    check();
  }
  assert.deepEqual(
    asked.map((time) => time / 60000),
    [61, 125],
  );
});
