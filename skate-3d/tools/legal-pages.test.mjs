// Impressum and Datenschutz of phase 7 part 2 (spec 12): built from i18n/, placeholders found
// and flagged as a draft, and the privacy text kept true to the code (storage keys, no network
// calls, cookies or other storage in the game modules).
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import test from "node:test";

import { BINDINGS_KEY } from "../input/bindings.mjs";
import { STORAGE } from "../i18n/legal-storage.de.mjs";
import { GHOST_KEY } from "../meta/ghost-store.mjs";
import { MISSIONS_KEY } from "../meta/mission-store.mjs";
import { TOTAL_RECORDS_KEY } from "../meta/records.mjs";
import { SETTINGS_KEY } from "../meta/settings.mjs";
import { TUTORIAL_DONE_KEY } from "../meta/tutorial.mjs";
import { RECORDS_KEY } from "../sim/records.mjs";
import { PAGES, isShipped, pagePath, renderPage } from "./legal/build.mjs";
import { findPlaceholders, isDraft } from "./legal/placeholders.mjs";

const GAME_DIR = path.resolve(new URL("../", import.meta.url).pathname);
const pageHtml = (page) => renderPage(page);
// ui/layout.mjs reads matchMedia at import, so its key is read from the source.
const LANDSCAPE_HINT_KEY = readFileSync(
  path.join(GAME_DIR, "ui/layout.mjs"),
  "utf8",
).match(/LANDSCAPE_HINT_KEY = "([^"]+)"/)[1];
const OLD_PROGRESS_KEYS = [
  "jungle-ride:ride-v5:progress",
  "jungle-ride:side-jungle-v4:progress",
];
// Game modules: everything shipped except the libraries in vendor/.
const GAME_DIRS = [
  "angel",
  "app",
  "audio",
  "i18n",
  "input",
  "meta",
  "render",
  "rider",
  "sim",
  "ui",
];

function gameModules() {
  const walk = (dir) =>
    readdirSync(path.join(GAME_DIR, dir)).flatMap((name) => {
      const file = `${dir}/${name}`;
      return statSync(path.join(GAME_DIR, file)).isDirectory()
        ? walk(file)
        : [file];
    });
  const top = readdirSync(GAME_DIR).filter((name) => name.endsWith(".mjs"));
  return [...top, ...GAME_DIRS.flatMap(walk)].filter((file) =>
    file.endsWith(".mjs"),
  );
}

const source = (file) => readFileSync(path.join(GAME_DIR, file), "utf8");

test("a page is on disk only when it has no placeholder, and then built from the current texts", () => {
  for (const page of PAGES) {
    const onDisk = existsSync(pagePath(page));
    assert.equal(
      onDisk,
      isShipped(page),
      `node skate-3d/tools/legal/build.mjs ausführen (${page.file})`,
    );
    if (onDisk)
      assert.equal(readFileSync(pagePath(page), "utf8"), renderPage(page), page.file);
  }
});

test("placeholders are found as marks, raw marks and plain words", () => {
  const html =
    '<p><mark class="placeholder">ANGABE FEHLT: Name</mark> [[Ort]] ANGABE FEHLT: Telefon</p>';
  assert.deepEqual(findPlaceholders(html), ["Name", "Ort", "Telefon"]);
});

test("a finished text has no placeholders", () => {
  assert.deepEqual(findPlaceholders("<p>Max Beispiel, Beispielweg 1</p>"), []);
});

test("every page with a placeholder carries the draft banner and noindex", () => {
  for (const page of PAGES) {
    const html = pageHtml(page);
    if (findPlaceholders(html).length) assert.ok(isDraft(html), page.file);
  }
});

test("a page without placeholders loses the banner and noindex", () => {
  const filled = {
    ...PAGES[0],
    sections: [{ heading: "Anbieter", blocks: [{ p: "Beispiel" }] }],
  };
  const html = renderPage(filled);
  assert.equal(html.includes("legal-draft"), findPlaceholders(html).length > 0);
});

test("the draft banner reads as asked", () => {
  for (const page of PAGES)
    assert.match(
      pageHtml(page),
      /Entwurf – Angaben fehlen, nicht veröffentlichen/,
    );
});

test("each page links the other one and back to the game", () => {
  for (const page of PAGES) {
    const html = pageHtml(page);
    assert.match(html, /href="\.\/"/);
    for (const other of PAGES)
      assert.ok(html.includes(`href="${other.file}"`), other.file);
  }
});

test("the start screen links a legal page exactly when it is shipped", () => {
  const index = source("index.html");
  for (const page of PAGES)
    assert.equal(index.includes(`href="${page.file}"`), isShipped(page), page.file);
});

test("the storage list names exactly the keys the game uses", () => {
  const scoped = (key) => `${key}:<Bereich>`;
  const inCode = [
    SETTINGS_KEY,
    BINDINGS_KEY,
    TUTORIAL_DONE_KEY,
    MISSIONS_KEY,
    GHOST_KEY,
    scoped(TOTAL_RECORDS_KEY),
    LANDSCAPE_HINT_KEY,
    scoped(RECORDS_KEY),
    ...OLD_PROGRESS_KEYS,
  ].sort();
  assert.deepEqual(STORAGE.map((entry) => entry.key).sort(), inCode);
});

test("the old keys in the list are the ones the mission store takes over", () => {
  const store = source("meta/mission-store.mjs");
  assert.ok(store.includes("`jungle-ride:${RULESET}:progress`"));
  assert.ok(store.includes('"jungle-ride:side-jungle-v4:progress"'));
});

test("only the known modules write to the browser storage", () => {
  const writers = gameModules().filter((file) =>
    /\.setItem\(/.test(source(file)),
  );
  assert.deepEqual(writers.sort(), [
    "input/bindings.mjs",
    "meta/ghost-store.mjs",
    "meta/mission-store.mjs",
    "meta/records.mjs",
    "meta/settings.mjs",
    "meta/tutorial.mjs",
    "sim/records.mjs",
    "ui/layout.mjs",
  ]);
});

test("the game modules make no network calls and use no cookies or other storage", () => {
  const forbidden =
    /\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|document\.cookie|sessionStorage|indexedDB|supabase/i;
  // i18n/ holds texts (the privacy page names Supabase for the other pages of the site).
  const code = gameModules().filter((file) => !file.startsWith("i18n/"));
  const hits = code.filter((file) => forbidden.test(source(file)));
  assert.deepEqual(hits, []);
});
