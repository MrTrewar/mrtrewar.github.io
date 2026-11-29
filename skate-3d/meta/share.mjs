// Sharing a run (spec 12): a text line with the day, distance, stage and best combo plus the link,
// the texts of the 1200×630 image card (drawn by ui/share-card.mjs), and the chain of ways: share
// the image file, else share the text, else copy the text to the clipboard. Nothing is sent to a
// server and the card carries no name or other data of the player. The browser parts come in as
// an object shaped like `navigator`, so the chain runs in Node with stand-ins.
import { SHARE } from "../i18n/share.de.mjs";
import { isDay } from "./daily.mjs";

export const SHARE_URL = "https://wiegero.com/skate-3d/";
export const ROUTES = Object.freeze([
  "file",
  "text",
  "clipboard",
  "cancelled",
  "failed",
]);

const fill = (template, params) =>
  template.replace(/\{(\w+)\}/g, (match, name) =>
    name in params ? String(params[name]) : match,
  );

const count = (value, least = 0) =>
  Number.isFinite(value) ? Math.max(least, Math.floor(value)) : least;

function checkCombo(combo) {
  if (!combo || !Number.isFinite(combo.points) || !Number.isFinite(combo.links))
    return null;
  return Object.freeze({
    points: count(combo.points),
    links: count(combo.links, 1),
  });
}

// What may be shared of a run, with every value checked: { daily, day, distance, stage, combo,
// score }. stage counts from 1, combo is { points, links } or null. Other fields are dropped.
export function shareSummary({ daily, day, distance, stage, combo, score }) {
  return Object.freeze({
    daily: Boolean(daily),
    day: isDay(day) ? day : "",
    distance: count(distance),
    stage: count(stage, 1),
    combo: checkCombo(combo),
    score: count(score),
  });
}

const comboText = (combo) =>
  combo ? fill(SHARE.combo, combo) : SHARE.comboNone;

const modeText = (summary) =>
  fill(summary.daily ? SHARE.modes.daily : SHARE.modes.endless, {
    day: summary.day,
  }).trim();

export function shareText(summary) {
  const line = fill(SHARE.line, {
    mode: modeText(summary),
    distance: summary.distance,
    stage: summary.stage,
    combo: comboText(summary.combo),
  });
  return `${line}\n${SHARE_URL}`;
}

export function cardTexts(summary) {
  const { card } = SHARE;
  return {
    brand: card.brand,
    eyebrow: modeText(summary).toUpperCase(),
    distance: fill(card.distance, summary),
    facts: [
      fill(card.stage, summary),
      fill(card.combo, { combo: comboText(summary.combo) }).toUpperCase(),
      fill(card.score, summary),
    ],
    address: card.address,
  };
}

export const shareFileName = (summary) =>
  fill(SHARE.fileName, { day: summary.day || "lauf" });

const cancelled = (error) => error?.name === "AbortError";

function canShareFile(api, file) {
  if (!file || typeof api.canShare !== "function") return false;
  try {
    return api.canShare({ files: [file] });
  } catch {
    return false;
  }
}

// One way of the chain: the route when it worked, "cancelled", or null to try the next way.
async function attempt(route, action) {
  try {
    await action();
    return route;
  } catch (error) {
    return cancelled(error) ? "cancelled" : null;
  }
}

// payload: { text, title, file }; file is a File (PNG) or null. Returns one of ROUTES. Call it
// straight from the click, without waiting for anything first: the browser allows a share only
// right after a user gesture.
export async function shareRun(api, { text, title, file }) {
  if (!api) return "failed";
  const ways = [
    canShareFile(api, file) && [
      "file",
      () => api.share({ files: [file], title, text }),
    ],
    typeof api.share === "function" && [
      "text",
      () => api.share({ title, text }),
    ],
    typeof api.clipboard?.writeText === "function" && [
      "clipboard",
      () => api.clipboard.writeText(text),
    ],
  ].filter(Boolean);
  for (const [route, action] of ways) {
    const result = await attempt(route, action);
    if (result) return result;
  }
  return "failed";
}
