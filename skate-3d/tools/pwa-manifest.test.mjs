// Home-screen app of phase 7 part 2 (spec 12): an own manifest for /skate-3d/; the old root
// manifest.json of the 2D game is retired (user decision 2026-11-28).
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const gameDir = new URL("../", import.meta.url);
const repoRoot = new URL("../../", import.meta.url);
const manifest = JSON.parse(
  readFileSync(new URL("manifest.webmanifest", gameDir), "utf8"),
);
const page = readFileSync(new URL("index.html", gameDir), "utf8");

// Width and height from the IHDR chunk of a PNG file.
function pngSize(url) {
  const bytes = readFileSync(url);
  return `${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`;
}

test("the manifest covers /skate-3d/ only", () => {
  assert.equal(manifest.id, "/skate-3d/");
  assert.equal(manifest.start_url, "/skate-3d/");
  assert.equal(manifest.scope, "/skate-3d/");
});

test("the app opens full screen and prefers landscape", () => {
  assert.equal(manifest.display, "fullscreen");
  assert.equal(manifest.orientation, "landscape");
});

test("every PNG icon exists in the size it claims", () => {
  for (const icon of manifest.icons.filter(
    (entry) => entry.type === "image/png",
  ))
    assert.equal(pngSize(new URL(icon.src, gameDir)), icon.sizes, icon.src);
});

test("the icons include 192 and 512 px and a maskable one", () => {
  const sizes = manifest.icons.map((icon) => `${icon.sizes} ${icon.purpose}`);
  for (const wanted of ["192x192 any", "512x512 any", "512x512 maskable"])
    assert.ok(sizes.includes(wanted), wanted);
});

test("the game page links its own manifest and the iOS icon", () => {
  assert.match(page, /<link rel="manifest" href="manifest\.webmanifest" \/>/);
  const touchIcon = page.match(/rel="apple-touch-icon" href="([^"]+)"/)[1];
  assert.equal(pngSize(new URL(touchIcon, gameDir)), "180x180");
});

test("the old root manifest of the 2D game is retired, so only /skate-3d/ installs as an app", () => {
  assert.equal(existsSync(new URL("manifest.json", repoRoot)), false);
  const classic = readFileSync(new URL("game.html", repoRoot), "utf8");
  assert.doesNotMatch(classic, /rel="manifest"/);
});
