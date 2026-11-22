// States of the "Erste Line" for the UI audit (phase 4 part 2): the first lesson right after the
// start, a lesson with a key cue over the rider (push gap, flip), and the dialog at the end. A
// fresh page (tutorial not yet done) is ridden by the cue player of the browser test; the end
// dialog is checked for keyboard use (focus inside, Tab stays, Escape does not close it).
import { createRequire } from "node:module";

import { GAME_URL, newGamePage } from "../browser/launch.mjs";
import { deterministicPage } from "../capture/page-scripts.mjs";
import { installPhase4Bot } from "../capture/phase4-bot.mjs";
import { installAuditProbe } from "./probe.mjs";

const require = createRequire(import.meta.url);
const { cuePlayer } = require("../browser/cue-player.cjs");

const LIMIT_FRAMES = 60 * 90;
// Cues at which the display is measured, in the order they come up.
const STOPS = Object.freeze([
  ["tutorial-push", "push", 20],
  ["tutorial-flip", "flip", 3],
]);

async function exposeSession(page) {
  await page.evaluate(async () => {
    window.game = (await import("./app/session.mjs")).session;
  });
}

async function endDialogChecks(page) {
  const focus = () =>
    page.evaluate(() =>
      Boolean(document.activeElement?.closest("#tutorial-done")),
    );
  const focused = await focus();
  let trapped = true;
  for (let press = 0; press < 6 && trapped; press++) {
    await page.keyboard.press("Tab");
    trapped = await focus();
  }
  await page.keyboard.press("Escape");
  const stays = await page.evaluate(
    () => !document.getElementById("tutorial-done").hidden,
  );
  return [
    { name: "Erste Line: Ende mit Fokus im Dialog", ok: focused, detail: "" },
    {
      name: "Erste Line: Tab bleibt im Dialog",
      ok: trapped,
      detail: "6 × Tab",
    },
    {
      name: "Erste Line: Escape lässt die Wahl offen",
      ok: stays,
      detail: "",
    },
  ];
}

export async function auditTutorial(browser, viewport, measure) {
  const { context, page, errors } = await newGamePage(
    browser,
    viewport,
    [[deterministicPage, 7]],
    { tutorialDone: false },
  );
  await page.addInitScript(`window.cuePlayerRun = ${cuePlayer.toString()};`);
  await page.goto(`${GAME_URL}?seed=3892833116`, { waitUntil: "networkidle" });
  await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
  await page.evaluate(installPhase4Bot);
  await page.evaluate(installAuditProbe);
  await exposeSession(page);
  await page.evaluate(() => window.advanceFrames(10));
  const states = [];
  await page.click("#start");
  await page.evaluate(() => window.advanceFrames(40));
  states.push(await measure(page, "tutorial"));
  for (const [state, cue, extra] of STOPS) {
    const stop = await page.evaluate(
      ([limit, stopCue]) => window.cuePlayerRun(limit, stopCue),
      [LIMIT_FRAMES, cue],
    );
    if (!stop.stopped) continue;
    // A few frames on, so the cue has settled over the rider.
    await page.evaluate((frames) => window.advanceFrames(frames), extra);
    states.push(await measure(page, state));
  }
  const end = await page.evaluate(
    (limit) => window.cuePlayerRun(limit),
    LIMIT_FRAMES,
  );
  const keyboard = [];
  if (end.state === "finished") {
    states.push(await measure(page, "tutorial-done"));
    keyboard.push(...(await endDialogChecks(page)));
  } else
    keyboard.push({
      name: "Erste Line: Ende erreicht",
      ok: false,
      detail: end.state,
    });
  await context.close();
  return { states, keyboard, errors };
}
