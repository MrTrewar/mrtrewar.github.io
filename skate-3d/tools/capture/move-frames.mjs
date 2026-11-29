// Gate-C evidence for the free movement (second showing, 2026-11-22): frame strips while D and A
// are held. On a long platform the bot holds the key, every `--every` frames the band around the
// rider is cut out; the strips stack them top to bottom with a red line at the rider's start x, so
// one sees how fast he moves in the frame and that he moves by whole pixels without flicker.
// node skate-3d/tools/capture/move-frames.mjs --out <ordner> [--size desk,land] [--frames 30] [--every 3]
// Deterministic like gate-c.mjs (seeded Math.random, virtual clock, run seed 3892833116).
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";

import {
  GAME_URL,
  VIEWPORTS,
  ensureServer,
  gameEntryPath,
  launchBrowser,
  newGamePage,
} from "../browser/launch.mjs";
import { deterministicPage } from "./page-scripts.mjs";
import { installTrickBot } from "./trick-bot.mjs";

const SCALES = Object.freeze({ desk: 2, land: 3, phone: 3 });
// Holds start on a platform with at least this many seconds of road left.
const ROOM_SECONDS = 0.8;
const KEYS = Object.freeze([
  ["d", "KeyD"],
  ["a", "KeyA"],
]);

function readOptions() {
  const { values } = parseArgs({
    options: {
      out: { type: "string" },
      size: { type: "string", default: "desk,land" },
      frames: { type: "string", default: "30" },
      every: { type: "string", default: "3" },
      "run-seed": { type: "string", default: "3892833116" },
    },
  });
  if (!values.out) throw new Error("--out <ordner> fehlt");
  return {
    out: path.resolve(values.out),
    sizes: values.size.split(",").map((size) => size.trim()),
    frames: Number(values.frames),
    every: Number(values.every),
    runSeed: values["run-seed"],
  };
}

// Rides with the trick bot until the rider stands on a platform with room left.
const RIDE_TO_ROOM = (room) =>
  window.botUntil(
    `r.time > 2 && r.support !== null && !r.rail && (() => { const s = r.surfaces.find((e) => e.id === r.support); return s && s.at + s.length / 2 - r.distance > r.speed * ${room}; })()`,
    4800,
    0,
  );

// Holds `code` and returns the rider's screen share and a PNG band per sampled frame.
async function holdAndSample(page, code, options, band) {
  await page.evaluate(
    (key) =>
      window.dispatchEvent(
        new KeyboardEvent("keydown", { code: key, bubbles: true }),
      ),
    code,
  );
  const samples = [];
  for (let frame = 0; frame <= options.frames; frame++) {
    const facts = await page.evaluate(() => {
      const r = window.inspect();
      return {
        x: r.riderScreenX,
        offset: r.offset,
        push: r.push,
        time: r.time,
      };
    });
    if (frame % options.every === 0)
      samples.push({
        frame,
        ...facts,
        png: await page.screenshot({ clip: band }),
      });
    else samples.push({ frame, ...facts });
    await page.evaluate(() => window.advanceFrames(1));
  }
  await page.evaluate(
    (key) =>
      window.dispatchEvent(
        new KeyboardEvent("keyup", { code: key, bubbles: true }),
      ),
    code,
  );
  return samples;
}

// Stacks the bands in a canvas of the page and returns the strip as PNG bytes.
async function stackBands(page, samples, band) {
  const images = samples
    .filter((sample) => sample.png)
    .map((sample) => ({
      src: `data:image/png;base64,${sample.png.toString("base64")}`,
      label: `${(sample.frame / 60).toFixed(2)} s`,
    }));
  const startX = samples[0].x * band.width;
  const data = await page.evaluate(
    async ({ images, startX, width, height }) => {
      const canvas = document.createElement("canvas");
      const scale = devicePixelRatio;
      canvas.width = width * scale;
      canvas.height = height * scale * images.length;
      const context = canvas.getContext("2d");
      for (const [index, image] of images.entries()) {
        const element = new Image();
        element.src = image.src;
        await element.decode();
        context.drawImage(element, 0, index * height * scale);
        context.fillStyle = "#ff3030";
        context.fillRect(
          startX * scale - scale,
          index * height * scale,
          2 * scale,
          height * scale,
        );
        context.font = `${14 * scale}px monospace`;
        context.fillStyle = "#ffffff";
        context.fillText(image.label, 8 * scale, (index * height + 18) * scale);
      }
      return canvas.toDataURL("image/png");
    },
    { images, startX, width: band.width, height: band.height },
  );
  return Buffer.from(data.split(",")[1], "base64");
}

// One fresh run per key: the capture bot does not push, so it would fall at the first push gap.
async function captureKey(browser, size, [name, code], options, entryPath) {
  const viewport = { ...VIEWPORTS[size], deviceScaleFactor: SCALES[size] };
  const { context, page, errors } = await newGamePage(browser, viewport, [
    [deterministicPage, 7],
  ]);
  try {
    await page.goto(`${GAME_URL}?v=move-frames&seed=${options.runSeed}`, {
      waitUntil: "networkidle",
    });
    await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
    await page.evaluate(installTrickBot, entryPath);
    await page.evaluate(() => window.advanceFrames(20));
    await page.click("#start");
    const reached = await page.evaluate(RIDE_TO_ROOM, ROOM_SECONDS);
    if (!reached.reached) return { reached: false, ...reached, errors };
    const top = await page.evaluate(() => window.inspect().riderScreenY);
    const height = Math.round(viewport.height * 0.34);
    const y = Math.max(
      0,
      Math.min(
        viewport.height - height,
        Math.round(top * viewport.height - height * 0.7),
      ),
    );
    const band = { x: 0, y, width: viewport.width, height };
    const samples = await holdAndSample(page, code, options, band);
    const file = `gate-c-3-${size}-${name}-halten.png`;
    await writeFile(path.join(options.out, file), await stackBands(page, samples, band));
    return {
      file,
      errors,
      track: samples.map(({ frame, x, offset, push }) => ({
        frame,
        x: Number(x.toFixed(4)),
        offset: Number(offset.toFixed(3)),
        push: Number(push.toFixed(3)),
      })),
    };
  } finally {
    await context.close();
  }
}

async function captureSize(browser, size, options, entryPath) {
  const result = { size, keys: {} };
  for (const key of KEYS)
    result.keys[key[0]] = await captureKey(browser, size, key, options, entryPath);
  return result;
}

async function main() {
  const options = readOptions();
  await ensureServer();
  await mkdir(options.out, { recursive: true });
  const entryPath = await gameEntryPath();
  const browser = await launchBrowser();
  const results = [];
  try {
    for (const size of options.sizes)
      results.push(await captureSize(browser, size, options, entryPath));
  } finally {
    await browser.close();
  }
  await writeFile(
    path.join(options.out, "gate-c-3-bewegung.json"),
    JSON.stringify(results, null, 2),
  );
  process.stdout.write(
    `${JSON.stringify(results.map((r) => ({ size: r.size, errors: r.errors, keys: Object.keys(r.keys) })))}\n`,
  );
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error}\n`);
  process.exit(1);
});
