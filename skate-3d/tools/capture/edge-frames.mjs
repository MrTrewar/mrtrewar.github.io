// Frame strips of the lower screen edge (fix 2026-11-27, "die schwarzen Kugeln unten bewegen sich
// mit"): per world and size the course bot rides 2 s while nothing, D or A is held; every
// `--every` frames the lower band of the screen is cut out and stacked top to bottom with a red
// line at the rider's start x. Overlay edges must run past to the left like the decks (faster),
// whatever the rider does with A/D.
// node skate-3d/tools/capture/edge-frames.mjs --out <ordner> [--world jungle,neon,dunes]
//   [--size desk,land] [--frames 120] [--every 12] [--prefix vorher]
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

const MODES = Object.freeze([
  ["ohne", null],
  ["d", "KeyD"],
  ["a", "KeyA"],
]);
const BAND_SHARE = 0.3;

function readOptions() {
  const { values } = parseArgs({
    options: {
      out: { type: "string" },
      world: { type: "string", default: "jungle,neon,dunes" },
      size: { type: "string", default: "desk,land" },
      frames: { type: "string", default: "120" },
      every: { type: "string", default: "12" },
      prefix: { type: "string", default: "kante" },
      "run-seed": { type: "string", default: "3892833116" },
    },
  });
  if (!values.out) throw new Error("--out <ordner> fehlt");
  return {
    out: path.resolve(values.out),
    worlds: values.world.split(",").map((world) => world.trim()),
    sizes: values.size.split(",").map((size) => size.trim()),
    frames: Number(values.frames),
    every: Number(values.every),
    prefix: values.prefix,
    runSeed: values["run-seed"],
  };
}

const press = ([type, code]) =>
  window.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true }));

// Rides with the bot (it jumps by geometry) and samples the band every `every` frames.
async function sample(page, code, options, band) {
  if (code) await page.evaluate(press, ["keydown", code]);
  const samples = [];
  for (let frame = 0; frame <= options.frames; frame++) {
    if (frame % options.every === 0) {
      const facts = await page.evaluate(() => {
        const r = window.inspect();
        return { x: r.riderScreenX, offset: r.offset, distance: r.distance };
      });
      samples.push({
        frame,
        ...facts,
        png: await page.screenshot({ clip: band }),
      });
    }
    await page.evaluate(() => window.botUntil("false", 1));
  }
  if (code) await page.evaluate(press, ["keyup", code]);
  return samples;
}

async function stackBands(page, samples, band) {
  const images = samples.map((entry) => ({
    src: `data:image/png;base64,${entry.png.toString("base64")}`,
    label: `${(entry.frame / 60).toFixed(2)} s`,
  }));
  const startX = samples[0].x * band.width;
  const data = await page.evaluate(
    async ({ images, startX, width, height }) => {
      const scale = devicePixelRatio;
      const canvas = document.createElement("canvas");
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
        context.fillRect(
          0,
          (index + 1) * height * scale - scale,
          width * scale,
          scale,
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

async function captureMode(
  browser,
  world,
  size,
  [name, code],
  options,
  entryPath,
) {
  const viewport = { ...VIEWPORTS[size], deviceScaleFactor: 1 };
  const { context, page, errors } = await newGamePage(browser, viewport, [
    [deterministicPage, 7],
  ]);
  try {
    await page.goto(
      `${GAME_URL}?v=edge-frames&seed=${options.runSeed}&world=${world}`,
      {
        waitUntil: "networkidle",
      },
    );
    await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
    await page.evaluate(installTrickBot, entryPath);
    await page.evaluate(() => window.advanceFrames(20));
    await page.click("#start");
    const reached = await page.evaluate(() =>
      window.botUntil("r.time > 3 && r.support !== null && !r.rail", 4800),
    );
    if (!reached.reached) return { world, size, mode: name, reached, errors };
    const height = Math.round(viewport.height * BAND_SHARE);
    const band = {
      x: 0,
      y: viewport.height - height,
      width: viewport.width,
      height,
    };
    const samples = await sample(page, code, options, band);
    const file = `${options.prefix}-${world}-${size}-${name}.png`;
    await writeFile(
      path.join(options.out, file),
      await stackBands(page, samples, band),
    );
    return {
      world,
      size,
      mode: name,
      file,
      errors,
      track: samples.map(({ frame, x, offset, distance }) => ({
        frame,
        x: Number(x.toFixed(4)),
        offset: Number(offset.toFixed(3)),
        distance: Number(distance.toFixed(2)),
      })),
    };
  } finally {
    await context.close();
  }
}

async function main() {
  const options = readOptions();
  await ensureServer();
  await mkdir(options.out, { recursive: true });
  const entryPath = await gameEntryPath();
  const browser = await launchBrowser();
  const results = [];
  try {
    for (const world of options.worlds)
      for (const size of options.sizes)
        for (const mode of MODES)
          results.push(
            await captureMode(browser, world, size, mode, options, entryPath),
          );
  } finally {
    await browser.close();
  }
  await writeFile(
    path.join(options.out, `${options.prefix}-kanten.json`),
    JSON.stringify(results, null, 2),
  );
  process.stdout.write(
    `${JSON.stringify(results.map(({ world, size, mode, file, errors }) => ({ world, size, mode, file, errors })))}\n`,
  );
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error}\n`);
  process.exit(1);
});
