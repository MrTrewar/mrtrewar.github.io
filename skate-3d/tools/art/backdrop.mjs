// Turns an old 2D level background into the far layer of a 3D world (spec section 6.1, step 2):
// crop ground strip and watermark, scale to 270 game pixels, reduce to the world palette,
// mirror so the tile repeats seamlessly. Needs ImageMagick 7 (`magick`).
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
    // Sky and silhouette tones without the two brightest sky bands, plus the mushroom accent:
    // the far plane must stay behind the silhouettes in brightness (diorama rule).
    palette: ["#0f3b3a", "#143f3c", "#1c5148", "#1f5c56", "#2c5a4e", "#2f7a6b", "#7a5cd6"],
  },
});

async function buildBackdrop(name) {
  const world = WORLDS[name];
  if (!world) throw new Error(`Unbekannte Welt: ${name}`);
  const work = await mkdtemp(path.join(tmpdir(), "jr-backdrop-"));
  const palette = path.join(work, "palette.png");
  const reduced = path.join(work, "reduced.png");
  const outDir = path.join(root, "skate-3d/assets/backdrops");
  const out = path.join(outDir, `${name}.png`);
  try {
    await mkdir(outDir, { recursive: true });
    await run("magick", [
      ...world.palette.map((hex) => `xc:${hex}`),
      "+append",
      palette,
    ]);
    const { width, height, x, y } = world.crop;
    await run("magick", [
      path.join(root, world.source),
      "-crop",
      `${width}x${height}+${x}+${y}`,
      "+repage",
      "-filter",
      "Box",
      "-resize",
      `x${world.height}`,
      "+dither",
      "-remap",
      palette,
      reduced,
    ]);
    await run("magick", [
      reduced,
      "(",
      reduced,
      "-flop",
      ")",
      "+append",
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
