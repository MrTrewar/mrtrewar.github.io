// CPU cost of the music per frame (phase 6): the perf runs (tools/perf/run.mjs) use a virtual
// clock, so in their few real seconds only a handful of notes are planned. This plans every piece
// at Fire + SPECIAL (all four voices) frame by frame for 30 s and times each frame, with and
// without CPU throttling (×4 = the budget's phone stand-in).
// node skate-3d/tools/audio/music-cost.mjs [--out datei.md]   (server on 4173 or TEST_URL)
import { writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";

import { SONG_DATA } from "../../audio/songs/index.mjs";
import { ensureServer, launchBrowser } from "../browser/launch.mjs";

const LAB_URL = new URL("tools/audio/lab.html", process.env.TEST_URL || "http://127.0.0.1:4173/skate-3d/");
const SONG_IDS = Object.freeze(Object.keys(SONG_DATA));

const { values } = parseArgs({ options: { out: { type: "string" } } });
await ensureServer(LAB_URL.href);
const browser = await launchBrowser();
const rows = [];
for (const throttle of [1, 4]) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(LAB_URL.href);
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: throttle });
  for (const song of SONG_IDS) {
    const cost = await page.evaluate(
      async (id) => (await import("./music-cost-page.mjs")).musicCost(id),
      song,
    );
    rows.push({ throttle, ...cost });
  }
  await context.close();
}
await browser.close();

const ms = (value) => value.toFixed(3).replace(".", ",");
const text = [
  "# Musik: CPU-Zeit pro Bild (Fire + SPECIAL, alle vier Stimmen, 30 s, 60 Bilder/s)",
  "",
  "| Drosselung | Stück | Noten | ms pro Sekunde Musik | Bild Median (ms) | Bild p95 (ms) | Bild Max (ms) |",
  "| --- | --- | --- | --- | --- | --- | --- |",
  ...rows.map((row) => `| ×${row.throttle} | ${SONG_DATA[row.song].title} | ${row.notes} | ${ms(row.perSecond)} | ${ms(row.p50)} | ${ms(row.p95)} | ${ms(row.max)} |`),
  "",
].join("\n");
if (values.out) await writeFile(values.out, text);
process.stdout.write(text);
