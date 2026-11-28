// Phase-4 UI audit (spec 10, derived from lab-prototypen/ui-audit/): for every size and display
// state the smallest text, the contrast of every text over the real pixels behind it, the touch
// buttons (64 px, jump 96 px, 12 px apart), controls outside the visible area, display parts over
// the rider or the course ahead, and keyboard use of every dialog. States since part 2: intro,
// help, boards, settings, pause, countdown, the run (start, run, flight, push, grind), angel,
// angel-power (every power-up chip showing, since 2026-11-28), card and the "Erste Line" (tutorial,
// tutorial-push, tutorial-flip, tutorial-done). Phase 7: intro-daily (the daily line with its
// countdown), toast ("MISSION ERFÜLLT" in the run) and card-shared (the note after TEILEN; the
// share sheet itself is replaced by a recorder, headless Chromium has none). Phase 7 part 2:
// card-update, intro-update (the update note), impressum, datenschutz (tools/ui/extras-audit.mjs).
// node skate-3d/tools/ui/audit.mjs [--size desk,land,phone,small] [--out <file.json>] [--shots <dir>]
//   [--world neon|dunes] (phase 5 part 2: the run states in front of that world's backdrop; the
//   "Erste Line" always rides in the jungle and is left out then)
// --shots writes one PNG per size and state. Exit code 1 when a rule fails. Deterministic like
// tools/capture/phase4.mjs.
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";

import {
  GAME_URL,
  VIEWPORTS,
  ensureServer,
  launchBrowser,
  newGamePage,
} from "../browser/launch.mjs";
import { deterministicPage } from "../capture/page-scripts.mjs";
import { installPhase4Bot } from "../capture/phase4-bot.mjs";
import {
  RULES,
  coverIssues,
  gap,
  noticeIssues,
  textIssues,
  touchIssues,
} from "./checks.mjs";
import { auditExtras } from "./extras-audit.mjs";
import { contrastOverPixels, decodePng, parseColor } from "./pixels.mjs";
import { installAuditProbe } from "./probe.mjs";
import { keyboardChecks } from "./keyboard-checks.mjs";
import { auditTutorial } from "./tutorial-audit.mjs";

const SIZES = Object.freeze({
  ...VIEWPORTS,
  small: Object.freeze({ width: 320, height: 568, touch: true }),
});
const PLAY_STEPS = Object.freeze([
  ["start", "r.time > 0.6", 0],
  ["toast", "!document.getElementById('mission-toast').hidden", 0],
  ["run", "r.time > 5 && r.support !== null && r.landingTime > 0.4", 0],
  ["flight", "r.air && r.trick && r.jumpTime > 0.32 && r.jumpTime < 0.5", 0],
  ["push", "window.botCue() === 'push'", 6],
  ["grind", "r.rail && r.particles > 8", 0],
]);
const RUN_SEED = "3892833116";

// The card and the dialogs must fit without scrolling at 844×390 and 390×844 (spec 10); at
// 320×568 they may scroll (every control is reachable), but NOCHMAL has to be visible.
const SCROLLING_CARD_ALLOWED = Object.freeze(["small"]);
// With the update note (once per new version, phase 7 part 2) the card ends above the note on
// portrait phones and may scroll there too.
const cardMayScroll = (size, state) =>
  SCROLLING_CARD_ALLOWED.includes(size) ||
  (state === "card-update" && size === "phone");
const options = { shots: null };

async function measure(page, state, size) {
  if (options.shots)
    await page.screenshot({
      path: join(options.shots, `${size}-${state}.png`),
    });
  const facts = await page.evaluate(() => ({
    ...window.auditFacts(),
    layout: window.layoutFacts(),
    mode: document.body.dataset.layout,
  }));
  await page.evaluate(() => window.hideText(true));
  const image = decodePng(await page.screenshot());
  await page.evaluate(() => window.hideText(false));
  // A rising float label fades out after 0.7 s by design (ui/float-points.mjs); while it fades it
  // is no longer meant to be read, so its contrast counts only at full opacity (phase 5: the new
  // course timing put a fading label into the flight capture).
  const readable = facts.texts.filter(
    (text) => !(text.key.startsWith("#float-points") && text.opacity < 1),
  );
  const texts = readable.map((text) => {
    const color = parseColor(text.color);
    const alpha = color.alpha * text.opacity;
    return {
      ...text,
      contrast: contrastOverPixels(image, text.rects, { ...color, alpha }),
    };
  });
  // Landscape touch buttons sit half transparent over the field by design (spec 10).
  const ignore = (panel) =>
    panel.selector === "#hud" ||
    panel.selector === "#end .dialog" ||
    (facts.mode === "touch" && panel.selector === ".touch-controls button");
  return {
    state,
    texts,
    touch: facts.touch,
    issues: [
      ...textIssues(texts),
      ...touchIssues(facts.touch),
      ...facts.controls
        .filter((control) => !control.inside && !control.scrolls)
        .map((control) => `${control.key} außerhalb ${control.box.join(",")}`),
      ...(facts.controls.some((control) => control.scrolls) &&
      !cardMayScroll(size, state)
        ? [`Dialog ${facts.modal} scrollt`]
        : []),
      ...coverIssues(facts.layout, ignore),
      ...noticeIssues(facts),
      ...(facts.cardScrolls && !cardMayScroll(size, state)
        ? ["Ergebniskarte scrollt"]
        : []),
      ...(facts.retryVisible ? [] : ["NOCHMAL nicht sichtbar"]),
    ],
  };
}

// The start screen in the daily mode (countdown on its button), then back to the free run.
async function dailyIntro(page, size) {
  await page.click('[data-mode="daily"]');
  await page.evaluate(() => window.advanceFrames(2));
  const state = await measure(page, "intro-daily", size);
  await page.click('[data-mode="endless"]');
  await page.evaluate(() => window.advanceFrames(2));
  return state;
}

// The card after TEILEN, with the note which way was taken.
async function sharedCard(page, size) {
  await page.evaluate(() =>
    Object.defineProperty(navigator, "share", {
      value: async () => undefined,
      configurable: true,
    }),
  );
  await page.click("#share");
  await page.waitForSelector("#share-status[data-route]");
  const state = await measure(page, "card-shared", size);
  await page.evaluate(() => document.activeElement?.blur());
  return state;
}

async function auditSize(browser, size, world) {
  const { context, page, errors } = await newGamePage(browser, SIZES[size], [
    [deterministicPage, 7],
  ]);
  const start = world ? `&world=${world}` : "";
  await page.goto(`${GAME_URL}?seed=${RUN_SEED}${start}`, {
    waitUntil: "networkidle",
  });
  await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
  await page.evaluate(installPhase4Bot);
  await page.evaluate(installAuditProbe);
  await page.evaluate(() => window.advanceFrames(10));
  // Players see the intro only in front of the jungle (showIntro resets the run to stage 0);
  // with ?world= it would stand in front of a world it never shows there.
  const states = world ? [] : [await measure(page, "intro", size)];
  if (!world) states.push(await dailyIntro(page, size));
  const hook = (state) => async () =>
    states.push(await measure(page, state, size));
  const keyboard = await keyboardChecks(page, {
    help: hook("help"),
    boards: hook("boards"),
    settings: hook("settings"),
    pause: hook("pause"),
    countdown: hook("countdown"),
  });
  for (const [state, condition, extra] of PLAY_STEPS) {
    const result = await page.evaluate(
      ({ condition, extra }) => window.botUntil(condition, 60 * 90, extra),
      { condition, extra },
    );
    if (result.reached) states.push(await measure(page, state, size));
  }
  await page.evaluate(() => window.crashSoon());
  const angel = await page.evaluate(() =>
    window.advanceUntil("r.state === 'angel'", 600, 240),
  );
  if (angel.reached) {
    states.push(await measure(page, "angel", size));
    // Every power-up running at once: the longest list of chips the angel's score block shows.
    await page.evaluate(async () => {
      const { flight } = await import("./app/angel-flow.mjs");
      Object.assign(flight.run.power, {
        rate: 3,
        spread: 3,
        shield: 3,
        wings: 2,
        wingsLeft: 14,
        pierce: 8,
        homing: 8,
        slow: 5,
        double: 10,
      });
      window.advanceFrames(2);
    });
    states.push(await measure(page, "angel-power", size));
  }
  await page.evaluate(() =>
    window.advanceUntil("r.state === 'over'", 7200, 30),
  );
  states.push(await measure(page, "card", size));
  states.push(await sharedCard(page, size));
  keyboard.push(...(await keyboardChecks(page, {}, "card")));
  if (!world)
    states.push(...(await auditExtras(page, size, measure, options.shots)));
  await context.close();
  if (world) return { size, states, keyboard, errors };
  const tutorial = await auditTutorial(
    browser,
    SIZES[size],
    (tutorialPage, state) => measure(tutorialPage, state, size),
  );
  return {
    size,
    states: [...tutorial.states, ...states],
    keyboard: [...keyboard, ...tutorial.keyboard],
    errors: [...errors, ...tutorial.errors],
  };
}

function summary(report) {
  const texts = report.states.flatMap((state) => state.texts);
  const touch = report.states.flatMap((state) => state.touch);
  const contrasts = texts
    .filter((text) => !text.disabled && text.contrast !== null)
    .map((text) => text.contrast);
  const sides = touch.flatMap(({ box }) => [box[2] - box[0], box[3] - box[1]]);
  const gaps = report.states.flatMap((state) =>
    state.touch.flatMap((first, index) =>
      state.touch.slice(index + 1).map((second) => gap(first.box, second.box)),
    ),
  );
  const least = (values) => (values.length ? Math.min(...values) : null);
  return {
    smallestFont: least(texts.map((text) => text.fontSize)),
    lowestContrast: least(contrasts)?.toFixed(2) ?? null,
    smallestTouch: least(sides),
    smallestGap: least(gaps),
  };
}

const { values } = parseArgs({
  options: {
    size: { type: "string", default: "desk,land,phone,small" },
    out: { type: "string" },
    shots: { type: "string" },
    world: { type: "string" },
  },
});
if (values.shots) {
  options.shots = values.shots;
  await mkdir(values.shots, { recursive: true });
}
await ensureServer();
const browser = await launchBrowser();
const reports = [];
try {
  for (const size of values.size.split(",").map((entry) => entry.trim()))
    reports.push(await auditSize(browser, size, values.world));
} finally {
  await browser.close();
}
const failures = [];
for (const report of reports) {
  const facts = summary(report);
  process.stdout.write(
    `${report.size}: Schrift ≥ ${facts.smallestFont} px, Kontrast ≥ ${facts.lowestContrast}, Tasten ≥ ${facts.smallestTouch} px, Abstand ≥ ${facts.smallestGap} px, Zustände ${report.states.map((state) => state.state).join(" ")}\n`,
  );
  for (const state of report.states)
    for (const issue of state.issues)
      failures.push(`${report.size} ${state.state}: ${issue}`);
  for (const check of report.keyboard.filter((entry) => !entry.ok))
    failures.push(`${report.size} Tastatur ${check.name}: ${check.detail}`);
  for (const error of report.errors)
    failures.push(`${report.size} Fehler: ${error}`);
}
if (values.out)
  await writeFile(values.out, `${JSON.stringify(reports, null, 1)}\n`);
process.stdout.write(
  failures.length
    ? `${failures.length} Verstöße (Regeln: Schrift ${RULES.minFont} px, Kontrast ${RULES.minContrast}):\n${failures.join("\n")}\n`
    : "Alle Regeln erfüllt.\n",
);
process.exitCode = failures.length ? 1 : 0;
