// Turns an old 2D level background into the far layer of a 3D world (spec section 6.1, step 2):
// crop ground strip and watermark, soften, scale to 270 game pixels, map brightness to three
// close tones of the world palette and cross-fade the ends into a seamless tile.
// The first version mirrored the image; the mirror seam made symmetric "faces" out of ferns
// and vines, and the full detail competed with the silhouettes. Needs ImageMagick 7 (`magick`).
// Phase 5 part 2: Neon District from level2_bg.jpg. Only the dense lower city is used (the sky of the
// image would cover the palette sky); the moon and every garbled sign are painted over in the
// building tone before the downscale (the moon is its own sprite, readable signs stand in front,
// render/worlds/neon-backdrop.mjs), and a fourth tone keeps the lit windows.
// node skate-3d/tools/art/backdrop.mjs [--world jungle|neon]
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
  neon: {
    source: "assets/images/backgrounds/level2_bg.jpg",
    // From under the skyline tops to above the ground strip and the watermark.
    crop: { width: 1024, height: 445, x: 0, y: 480 },
    // Garbled signs, in crop coordinates: the big sign, vertical signs, small boards.
    paint: {
      tone: "#2a3560",
      rects: [
        [488, 0, 618, 75],
        [745, 110, 780, 240],
        [336, 110, 360, 280],
        [402, 120, 437, 260],
        [95, 232, 130, 322],
        [643, 275, 662, 352],
        [735, 275, 760, 352],
        [780, 300, 852, 332],
        [0, 198, 54, 240],
        [965, 198, 1024, 240],
        [430, 180, 476, 260],
      ],
    },
    height: 135,
    blur: 1.2,
    thresholds: [0.2, 0.36, 0.58],
    // Lighter than the silhouettes (#11183a, #1a2450, #263566): violet haze; the light tone is
    // the lit windows.
    tones: ["#26285e", "#303270", "#403d84", "#9a80c8"],
    seam: 24,
  },
});

// Brightness → tone index / (tones − 1): "u<a?0:(u<b?0.5:1)" for three tones.
function toneExpression(thresholds) {
  const last = thresholds.length;
  return thresholds.reduceRight(
    (inner, threshold, index) => `(u<${threshold}?${index / last}:${inner})`,
    "1",
  );
}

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
    const paint = world.paint
      ? [
          "-fill",
          world.paint.tone,
          ...world.paint.rects.flatMap((rect) => ["-draw", `rectangle ${rect.join(",")}`]),
        ]
      : [];
    await run("magick", [
      path.join(root, world.source),
      "-crop",
      `${width}x${height}+${x}+${y}`,
      "+repage",
      ...paint,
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
    await run("magick", [
      file("blend"),
      file("middle"),
      "+append",
      "-fx",
      toneExpression(world.thresholds),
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
