// Every file the game page loads, found from the source: the static import graph from
// app/main.mjs (bare "three" resolved through the import map of index.html), the links and
// scripts of the pages, url() in the style sheets, asset paths named in modules and the icons of
// the manifest. tools/pwa-precache.test.mjs checks that the precache list holds all of them;
// tools/pwa-browser.test.cjs checks the same against what the browser really fetched.
import { readFileSync } from "node:fs";
import path from "node:path";

import { GAME_DIR } from "./precache.mjs";

const PAGES = Object.freeze([
  "index.html",
  "impressum.html",
  "datenschutz.html",
]);
const IMPORT =
  /(?:^|[;\s])(?:import|export)\s*(?:[^'"`;]*?\sfrom\s*)?["']([^"']+)["']/g;
const ASSET = /["'`](?:\.{1,2}\/)*(assets\/[^"'`?#\s]+)/g;
const PAGE_REF =
  /<(?:link|script)\b[^>]*\b(?:href|src)="([^"#:]+?)(?:\?[^"]*)?"/g;
const CSS_URL = /url\(\s*["']?([^"')?#]+)[^)]*\)/g;

const read = (file) => readFileSync(path.join(GAME_DIR, file), "utf8");
const tryRead = (file) => {
  try {
    return read(file);
  } catch {
    return null;
  }
};

// Block comments and whole-line comments (vendor files show example imports in their docs).
const withoutComments = (source) =>
  source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

const relativeTo = (from, target) =>
  path.posix.normalize(path.posix.join(path.posix.dirname(from), target));

function importMap() {
  const match = read("index.html").match(
    /<script type="importmap">([\s\S]*?)<\/script>/,
  );
  return match ? JSON.parse(match[1]).imports : {};
}

function moduleGraph(entry, imports) {
  const seen = new Set();
  const queue = [entry];
  while (queue.length) {
    const file = queue.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    const source = withoutComments(read(file));
    for (const [, specifier] of source.matchAll(IMPORT)) {
      const target =
        specifier in imports
          ? path.posix.normalize(imports[specifier])
          : relativeTo(file, specifier);
      queue.push(target);
    }
  }
  return [...seen];
}

const assetsNamedIn = (files) =>
  files.flatMap((file) =>
    [...withoutComments(read(file)).matchAll(ASSET)].map((match) => match[1]),
  );

function pageFiles() {
  return PAGES.flatMap((page) => {
    const html = tryRead(page);
    if (html === null) return [];
    const refs = [...html.matchAll(PAGE_REF)].map((match) =>
      relativeTo(page, match[1]),
    );
    return [page, ...refs];
  });
}

function styleFiles(sheets) {
  return sheets.flatMap((sheet) =>
    [...read(sheet).matchAll(CSS_URL)]
      .filter((match) => !match[1].startsWith("data:"))
      .map((match) => relativeTo(sheet, match[1])),
  );
}

function manifestIcons() {
  const manifest = JSON.parse(read("manifest.webmanifest"));
  return ["manifest.webmanifest", ...manifest.icons.map((icon) => icon.src)];
}

export function loadedFiles() {
  const modules = moduleGraph("app/main.mjs", importMap());
  const pages = pageFiles();
  const sheets = pages.filter((file) => file.endsWith(".css"));
  const pageModules = pages
    .filter((file) => file.endsWith(".mjs") && file !== "app/main.mjs")
    .flatMap((file) => moduleGraph(file, importMap()));
  const all = [
    ...pages,
    ...modules,
    ...pageModules,
    ...styleFiles(sheets),
    ...assetsNamedIn([...modules, ...pageModules]),
    ...manifestIcons(),
  ];
  return [...new Set(all)].sort();
}
