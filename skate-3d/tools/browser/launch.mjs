import { chromium } from "playwright-core";

export const CHROME_PATH =
  process.env.CHROME_PATH ||
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
export const GAME_URL =
  process.env.TEST_URL || "http://127.0.0.1:4173/skate-3d/";

export const VIEWPORTS = Object.freeze({
  desk: Object.freeze({ width: 1440, height: 900, touch: false }),
  land: Object.freeze({ width: 844, height: 390, touch: true }),
  phone: Object.freeze({ width: 390, height: 844, touch: true }),
});

export function launchBrowser(extraArgs = []) {
  return chromium.launch({
    headless: true,
    executablePath: CHROME_PATH,
    args: [
      "--enable-webgl",
      "--ignore-gpu-blocklist",
      "--use-angle=metal",
      ...extraArgs,
    ],
  });
}

export async function ensureServer(url = GAME_URL) {
  try {
    const response = await fetch(url);
    if (response.ok) return;
    throw new Error(`HTTP ${response.status}`);
  } catch (error) {
    throw new Error(
      `Spiel nicht erreichbar unter ${url} (${error.message}). Erst "node skate-3d/tools/serve.mjs" starten.`,
    );
  }
}

// The game entry moved from game.js to app/main.mjs in phase 0; tools support both.
export async function gameEntryPath(url = GAME_URL) {
  const response = await fetch(new URL("app/main.mjs", url));
  return response.ok ? "./app/main.mjs" : "./game.js";
}

// Since phase 4 part 2 the first run of a browser is the tutorial "Erste Line"; tools start with it
// marked as done (meta/tutorial.mjs TUTORIAL_DONE_KEY) unless they test it ({ tutorialDone: false }).
export const TUTORIAL_DONE_KEY = "jungle-ride:ride-v5:tutorial";

function markTutorialDone(key) {
  try {
    localStorage.setItem(key, "done");
  } catch {
    // storage blocked: the page shows the tutorial
  }
}

export async function newGamePage(
  browser,
  viewport,
  initScripts = [],
  { tutorialDone = true } = {},
) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: viewport.deviceScaleFactor || 1,
    hasTouch: viewport.touch,
    isMobile: viewport.touch,
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("response", (response) => {
    if (response.status() >= 400)
      errors.push(`${response.status()} ${response.url()}`);
  });
  if (tutorialDone) await page.addInitScript(markTutorialDone, TUTORIAL_DONE_KEY);
  for (const [script, argument] of initScripts)
    await page.addInitScript(script, argument);
  return { context, page, errors };
}
