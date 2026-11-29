// States of phase 7 part 2 for the UI audit: the update note over the result card and on the
// start screen (offered by hand: headless Chromium runs without the service worker), the way to
// Impressum and Datenschutz (card → MENÜ → link, at most two clicks), and both pages themselves:
// every text ≥ 12 px and ≥ 4.5:1 over the real pixels, scrolled through screen by screen, and no
// sideways scrolling. The pages scroll by design, so controls below the fold are fine there.
import { existsSync } from "node:fs";
import { join } from "node:path";

import { textIssues } from "./checks.mjs";
import { contrastOverPixels, decodePng, parseColor } from "./pixels.mjs";
import { installAuditProbe } from "./probe.mjs";

// Only the pages that ship (a draft with placeholders is not written, see tools/legal/build.mjs).
const LEGAL_FILES = Object.freeze(
  ["impressum.html", "datenschutz.html"].filter((file) =>
    existsSync(new URL(`../../${file}`, import.meta.url)),
  ),
);

const withContrast = (image, texts) =>
  texts.map((text) => {
    const color = parseColor(text.color);
    return {
      ...text,
      contrast: contrastOverPixels(image, text.rects, {
        ...color,
        alpha: color.alpha * text.opacity,
      }),
    };
  });

// A link to the file that shows on screen (the footer and the start screen's links take turns).
function visibleLink(page, file) {
  return page.evaluate((href) => {
    const links = [...document.querySelectorAll(`a[href="${href}"]`)];
    const onScreen = (link) => {
      const box = link.getBoundingClientRect();
      const css = getComputedStyle(link);
      return (
        box.width > 0 &&
        css.visibility !== "hidden" &&
        css.display !== "none" &&
        box.top >= 0 &&
        box.bottom <= innerHeight &&
        box.left >= 0 &&
        box.right <= innerWidth
      );
    };
    const link = links.find(onScreen);
    if (!link) return null;
    const box = link.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  }, file);
}

async function legalState(page, state, size, shots) {
  await page.evaluate(installAuditProbe);
  if (shots)
    await page.screenshot({
      path: join(shots, `${size}-${state}.png`),
      fullPage: true,
    });
  const { height, sideways } = await page.evaluate(() => ({
    height: document.documentElement.scrollHeight,
    sideways: document.documentElement.scrollWidth > innerWidth + 0.5,
  }));
  const screen = page.viewportSize().height;
  const texts = [];
  for (let top = 0; top < height; top += screen) {
    await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), top);
    const facts = await page.evaluate(() => window.auditFacts());
    await page.evaluate(() => window.hideText(true));
    const image = decodePng(await page.screenshot());
    await page.evaluate(() => window.hideText(false));
    texts.push(...withContrast(image, facts.texts));
  }
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  const issues = [...new Set(textIssues(texts))];
  if (sideways) issues.push("Seite scrollt seitlich");
  return { state, texts, touch: [], issues };
}

// Opens the page through the link on screen; null when there is none.
async function follow(page, file) {
  const spot = await visibleLink(page, file);
  if (!spot) return false;
  await Promise.all([
    page.waitForURL(`**/${file}`),
    page.mouse.click(spot.x, spot.y),
  ]);
  return true;
}

// Runs on the result card; ends on the Datenschutz page.
export async function auditExtras(page, size, measure, shots) {
  await page.evaluate(async () => {
    const notice = await import("./ui/update-notice.mjs");
    notice.offerUpdate(() => undefined);
    window.advanceFrames(2);
  });
  const states = [await measure(page, "card-update", size)];
  const path = [];
  const menu = await page.$("#back-menu");
  if (!menu || !(await menu.isVisible())) path.push("MENÜ auf der Karte fehlt");
  else {
    await menu.click();
    await page.evaluate(() => window.advanceFrames(4));
    states.push(await measure(page, "intro-update", size));
  }
  for (const file of LEGAL_FILES)
    if (!(await visibleLink(page, file)))
      path.push(`kein sichtbarer Link zu ${file} auf dem Startbildschirm`);
  if (LEGAL_FILES.length && (await follow(page, LEGAL_FILES[0]))) {
    states.push(await legalState(page, "impressum", size, shots));
    if (await follow(page, LEGAL_FILES[1]))
      states.push(await legalState(page, "datenschutz", size, shots));
    else path.push("kein Link vom Impressum zum Datenschutz");
  }
  states.at(-1).issues.push(...path);
  return states;
}
