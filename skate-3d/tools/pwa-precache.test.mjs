// Precache list of the service worker (phase 7 part 2): complete against the files the game loads,
// fresh against the files on disk, nothing from the tools. When a test here fails after a change
// to the game, run `node skate-3d/tools/pwa/precache.mjs`.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

import { loadedFiles } from "./pwa/loaded-files.mjs";
import {
  GAME_DIR,
  precacheFiles,
  precacheVersion,
  storedPrecache,
} from "./pwa/precache.mjs";

const stored = storedPrecache();
const REGENERATE = "node skate-3d/tools/pwa/precache.mjs ausführen";

test("the stored list equals the files on disk", () => {
  assert.deepEqual(stored.files, precacheFiles(), REGENERATE);
});

test("the stored version matches the contents of every listed file", () => {
  assert.equal(stored.version, precacheVersion(), REGENERATE);
});

test("every file the game loads is in the list", () => {
  const listed = new Set(stored.files);
  assert.deepEqual(
    loadedFiles().filter((file) => !listed.has(file)),
    [],
  );
});

test("the list holds the game page, fonts, model, far planes and icons", () => {
  for (const file of [
    "",
    "index.html",
    "manifest.webmanifest",
    "vendor/three.module.js",
    "vendor/fonts/jetbrains-mono-latin.woff2",
    "vendor/fonts/sofia-sans-extra-condensed-latin.woff2",
    "assets/rider-v2.glb",
    "assets/backdrops/jungle.png",
    "assets/backdrops/neon.png",
    "assets/icons/icon-192.png",
  ])
    assert.ok(stored.files.includes(file), file);
});

test("tools, Blender sources and the worker itself stay out of the list", () => {
  const outside = stored.files.filter((file) =>
    /^(tools|blender)\/|^sw(-files)?\.js$|README/.test(file),
  );
  assert.deepEqual(outside, []);
});

test("the cache name has the prefix jr- and the stored version", () => {
  const worker = readFileSync(path.join(GAME_DIR, "sw.js"), "utf8");
  assert.match(worker, /const CACHE_PREFIX = "jr-";/);
  assert.match(
    worker,
    /const CACHE_NAME = `\$\{CACHE_PREFIX\}\$\{PRECACHE_VERSION\}`;/,
  );
  assert.match(stored.version, /^[0-9a-f]{12}$/);
});
