// Registers the service worker of /skate-3d/ (sw.js, phase 7 part 2, spec 12) and reports a new
// version that waits in the background. Browsers accept a worker only on https and on the local
// machine; on http in the LAN (phone tests) the game simply runs without one.
// Automated browsers (Playwright and Puppeteer set navigator.webdriver) run the regression
// suites, the UI audit and the perf tools: they must load every file from the network, and a
// precache download beside a measurement would distort it. There the worker stays off unless the
// address asks for it with ?sw=on (tools/pwa-browser.test.cjs). ?sw=off removes the worker and
// its "jr-" caches in any browser.
import { offerUpdate, setUpdateCheck } from "../ui/update-notice.mjs";

export const WORKER_URL = new URL("../sw.js", import.meta.url);
export const WORKER_SCOPE = new URL("../", import.meta.url);
export const CACHE_PREFIX = "jr-";
export const SKIP_WAITING = Object.freeze({ type: "jr-skip-waiting" });

const LOCAL_HOSTS = Object.freeze(["localhost", "127.0.0.1", "[::1]"]);
const CHECK_INTERVAL_MS = 60 * 60 * 1000;

export const workerChoice = (search) => new URLSearchParams(search).get("sw");

export const workerAllowed = ({ protocol, hostname }) =>
  protocol === "https:" || LOCAL_HOSTS.includes(hostname);

export function workerWanted(location, automated) {
  const choice = workerChoice(location.search);
  if (choice === "off" || !workerAllowed(location)) return false;
  return !automated || choice === "on";
}

// Only this game's registration and caches; other apps of the origin keep theirs.
export async function removeWorker(
  container,
  cacheStorage,
  scope = WORKER_SCOPE.href,
) {
  const registrations = await container.getRegistrations();
  await Promise.all(
    registrations
      .filter((registration) => registration.scope === scope)
      .map((registration) => registration.unregister()),
  );
  const names = (await cacheStorage?.keys()) ?? [];
  await Promise.all(
    names
      .filter((name) => name.startsWith(CACHE_PREFIX))
      .map((name) => cacheStorage.delete(name)),
  );
}

// onUpdate(worker) for a new version that is installed and waits; never for the first install
// (no controller yet), which needs no reload.
export function watchForUpdates(registration, container, onUpdate) {
  const offer = (worker) => {
    if (worker && container.controller) onUpdate(worker);
  };
  offer(registration.waiting);
  registration.addEventListener("updatefound", () => {
    const worker = registration.installing;
    worker?.addEventListener("statechange", () => {
      if (worker.state === "installed") offer(worker);
    });
  });
}

// Resolves to the registration, or null without a worker. Never throws: a refused or missing
// worker must not stop the game.
export async function startServiceWorker({
  location,
  navigator,
  caches,
  onUpdate,
}) {
  try {
    const container = navigator?.serviceWorker;
    if (!container) return null;
    if (workerChoice(location.search) === "off") {
      await removeWorker(container, caches);
      return null;
    }
    if (!workerWanted(location, Boolean(navigator.webdriver))) return null;
    const registration = await container.register(WORKER_URL.href, {
      scope: WORKER_SCOPE.href,
      updateViaCache: "none",
    });
    watchForUpdates(registration, container, onUpdate);
    return registration;
  } catch {
    return null;
  }
}

// Only the tab whose player asked reloads; other open tabs keep running their run.
export function applyUpdate(worker, container, reload) {
  container.addEventListener("controllerchange", () => reload(), {
    once: true,
  });
  worker.postMessage(SKIP_WAITING);
}

// A tab that stays open for days asks for a new version on the start screen, at most hourly.
export function updateChecker(registration, now = Date.now) {
  const last = { time: now() };
  return () => {
    if (now() - last.time < CHECK_INTERVAL_MS) return;
    last.time = now();
    registration.update().catch(() => undefined);
  };
}

// From app/main.mjs once the start screen is ready, so the precache download does not compete
// with loading the game.
export async function wireServiceWorker() {
  const { location, navigator } = globalThis;
  const registration = await startServiceWorker({
    location,
    navigator,
    caches: globalThis.caches,
    onUpdate: (worker) =>
      offerUpdate(() =>
        applyUpdate(worker, navigator.serviceWorker, () => location.reload()),
      ),
  });
  if (registration) setUpdateCheck(updateChecker(registration));
}
