// The preview of the game when its address is shared (spec 12): Open Graph tags in index.html with
// absolute addresses (crawlers run no scripts) and the 1200×630 image they point to.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const PUBLIC = "https://wiegero.com/skate-3d/";
const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const tag = (name) =>
  html.match(new RegExp(`property="${name}"\\s+content="([^"]+)"`))?.[1];

test("the preview names the public address of the game", () => {
  assert.equal(tag("og:url"), PUBLIC);
  assert.equal(tag("og:type"), "website");
});

test("the preview has a title, a description and a described image", () => {
  assert.ok(tag("og:title") && tag("og:description") && tag("og:image:alt"));
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
});

test("the preview image is a 1200×630 PNG at an absolute address", async () => {
  assert.equal(tag("og:image"), `${PUBLIC}assets/og-image.png`);
  assert.deepEqual([tag("og:image:width"), tag("og:image:height")], ["1200", "630"]);
  const png = await readFile(new URL("../assets/og-image.png", import.meta.url));
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
});
