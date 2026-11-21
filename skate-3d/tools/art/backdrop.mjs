// Turns an old 2D level background into the far layer of a 3D world (spec section 6.1, step 2):
// crop ground strip and watermark, soften, scale to 270 game pixels, map brightness to three
// close tones of the world palette and cross-fade the ends into a seamless tile.
// The first version mirrored the image; the mirror seam made symmetric "faces" out of ferns
// and vines, and the full detail competed with the silhouettes. Needs ImageMagick 7 (`magick`).
// node skate-3d/tools/art/backdrop.mjs [--world jungle]
import { execFile } from "node:child_process";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs, promisify } from "node:util";

const run = promisify(execFile);
const root = path.resolve(fileURLToPath(new URL("../../../", import.meta.url)));

const WORLDS = Object.freeze({
  jungle: {
    source: "assets/images/backgrounds/level1_bg.jpg",
    // Ground strip and the generator watermark start below this line.
    crop: { width: 1024, height: 860, x: 0, y: 0 },
    height: 270,
    // Blur radius in source pixels: removes leaf detail before the downscale.
    blur: 2,
    // Brightness thresholds between the three tones (after auto-level).
    thresholds: [0.42, 0.68],
    // Dark to light: mixes of the sky bands #1f5c56, #2f7a6b and #8fc7a0. All three are lighter
    // than the silhouettes and close together, so the far plane reads as haze behind them.
    tones: ["#276b60", "#2f7a6b", "#428976"],
    // Columns cross-faded from the right end into the left end.
    seam: 48,
  },
});

async function size(file) {
  const { stdout } = await run("magick", [
    "identify",
    "-format",
    "%w %h",
    file,
  ]);
  return stdout.split(" ").map(Number);
}

async function buildBackdrop(name) {
  const world = WORLDS[name];
  if (!world) throw new Error(`Unbekannte Welt: ${name}`);
  const work = await mkdtemp(path.join(tmpdir(), "jr-backdrop-"));
  const file = (part) => path.join(work, `${part}.png`);
  const outDir = path.join(root, "skate-3d/assets/backdrops");
  const out = path.join(outDir, `${name}.png`);
  try {
    await mkdir(outDir, { recursive: true });
    const { width, height, x, y } = world.crop;
    await run("magick", [
      path.join(root, world.source),
      "-crop",
      `${width}x${height}+${x}+${y}`,
      "+repage",
      "-blur",
      `0x${world.blur}`,
      "-filter",
      "Box",
      "-resize",
      `x${world.height}`,
      "-colorspace",
      "Gray",
      "-auto-level",
      file("small"),
    ]);
    const [smallWidth, smallHeight] = await size(file("small"));
    const seam = world.seam;
    const tileWidth = smallWidth - seam;
    const crop = (part, columns, left) =>
      run("magick", [
        file("small"),
        "-crop",
        `${columns}x${smallHeight}+${left}+0`,
        "+repage",
        file(part),
      ]);
    await crop("start", seam, 0);
    await crop("end", seam, tileWidth);
    await crop("middle", tileWidth - seam, seam);
    // Left edge shows the image end (continues the previous tile), fading into the image start.
    await run("magick", [
      "-size",
      `${seam}x${smallHeight}`,
      "-define",
      "gradient:direction=east",
      "gradient:white-black",
      file("mask"),
    ]);
    await run("magick", [
      file("start"),
      file("end"),
      file("mask"),
      "-composite",
      file("blend"),
    ]);
    const [low, high] = world.thresholds;
    await run("magick", [
      file("blend"),
      file("middle"),
      "+append",
      "-fx",
      `u<${low}?0:(u<${high}?0.5:1)`,
      "(",
      ...world.tones.map((tone) => `xc:${tone}`),
      "+append",
      ")",
      "-interpolate",
      "integer",
      "-clut",
      "-strip",
      "-define",
      "png:color-type=3",
      out,
    ]);
    const { stdout } = await run("magick", [
      "identify",
      "-format",
      "%wx%h, %k Farben",
      out,
    ]);
    process.stdout.write(`${path.relative(root, out)}: ${stdout}\n`);
  } finally {
    await rm(work, { recursive: true, force: true });
  }
}

const { values } = parseArgs({
  options: { world: { type: "string", default: "jungle" } },
});
buildBackdrop(values.world).catch((error) => {
  process.stderr.write(`${error.stderr || error.message}\n`);
  process.exit(1);
});
