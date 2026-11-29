// Runs skate-3d/sw.js in a Node VM with stand-ins for the service worker globals (self, caches,
// clients, fetch, importScripts), so tools/pwa-worker.test.mjs can fire install, activate, fetch
// and message events and look at the caches afterwards.
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";

import { GAME_DIR, LIST_FILE, WORKER_FILE } from "./precache.mjs";

export const ORIGIN = "https://wiegero.com";
export const SCOPE = `${ORIGIN}/skate-3d/`;

class FakeCache {
  constructor() {
    this.entries = new Map();
  }

  async put(url, response) {
    this.entries.set(url, response);
  }

  async match(url) {
    return this.entries.get(url);
  }
}

class FakeCacheStorage {
  constructor(names = []) {
    this.store = new Map(names.map((name) => [name, new FakeCache()]));
  }

  async open(name) {
    if (!this.store.has(name)) this.store.set(name, new FakeCache());
    return this.store.get(name);
  }

  async keys() {
    return [...this.store.keys()];
  }

  async delete(name) {
    return this.store.delete(name);
  }
}

// An answer like fetch() gives: status 200 of this origin unless the test says otherwise.
export const answerFor = (url, overrides = {}) => ({
  status: 200,
  type: new URL(url).origin === ORIGIN ? "basic" : "opaque",
  redirected: false,
  url,
  body: `network:${url}`,
  ...overrides,
});

// network(url, init) → answer; clients: { id: url } of the open pages.
export function loadWorker({
  network = (url) => answerFor(url),
  cacheNames = [],
  clients = {},
} = {}) {
  const listeners = new Map();
  const fetched = [];
  const calls = { skipWaiting: 0, claim: 0 };
  const caches = new FakeCacheStorage(cacheNames);
  const self = {
    registration: { scope: SCOPE },
    location: new URL(`${SCOPE}${WORKER_FILE}`),
    clients: {
      get: async (id) => (id in clients ? { id, url: clients[id] } : undefined),
      claim: async () => {
        calls.claim += 1;
      },
    },
    skipWaiting: () => {
      calls.skipWaiting += 1;
    },
    addEventListener: (type, listener) => listeners.set(type, listener),
  };
  const context = vm.createContext({
    self,
    caches,
    URL,
    Set,
    Promise,
    Error,
    fetch: async (input, init = {}) => {
      const url = typeof input === "string" ? input : input.url;
      fetched.push({ url, init });
      return network(url, init);
    },
    importScripts: () =>
      vm.runInContext(
        readFileSync(path.join(GAME_DIR, LIST_FILE), "utf8"),
        context,
      ),
  });
  vm.runInContext(
    readFileSync(path.join(GAME_DIR, WORKER_FILE), "utf8"),
    context,
  );
  const lifecycle = async (type) => {
    const waits = [];
    listeners.get(type)({ waitUntil: (promise) => waits.push(promise) });
    await Promise.all(waits);
  };
  // Resolves to the answer the worker gave, or null when it left the request to the browser.
  const request = async (url, { method = "GET", clientId = "" } = {}) => {
    const answers = [];
    listeners.get("fetch")({
      request: { url, method },
      clientId,
      respondWith: (promise) => answers.push(promise),
    });
    return answers.length ? answers[0] : null;
  };
  const message = (data) => listeners.get("message")({ data });
  return { caches, fetched, calls, lifecycle, request, message, self };
}
