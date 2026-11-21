// Likeness sheet for gate B (spec section 8.5): the three original sprites next to the model in the
// same pose and at the same height, drawn through the game's own sprite pipeline, plus every clip at
// game size. node skate-3d/tools/art/likeness-sheet.mjs --out <file.png> [--title "Runde 1"]
import { execFile } from "node:child_process";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs, promisify } from "node:util";

import { GAME_URL, ensureServer, launchBrowser } from "../browser/launch.mjs";

const run = promisify(execFile);
const IMAGES = fileURLToPath(
  new URL("../../../assets/images/", import.meta.url),
);
// macOS system font; ImageMagick does not resolve font names without a font config.
const FONT = process.env.SHEET_FONT || "/System/Library/Fonts/Geneva.ttf";
const KEY = "#ff00ff";
const SHEET = "#173f3c";
const GAME = "#1f5c56";
const FIGURE_HEIGHT = 64;
const PAIRS = [
  {
    sprite: "player_body_idle.png",
    clip: "roll",
    time: 0,
    label: "Idle / Rollen",
  },
  {
    sprite: "player_body_pushing.png",
    clip: "push",
    time: 0.25,
    label: "Pushen",
  },
  {
    sprite: "player_body_jumping.png",
    clip: "crouch",
    time: 0,
    label: "Sprung / Hocke",
  },
];
const CLIPS = [
  ["roll", 0],
  ["push", 0.25],
  ["brake", 0],
  ["crouch", 0],
  ["takeoff", 0.12],
  ["air", 0.25],
  ["land", 0.08],
  ["bail", 0.17],
  ["grind-fifty", 0],
  ["grind-five-o", 0],
  ["grind-nose", 0],
  ["grind-board", 0],
];

const magick = (...args) => run("magick", args.flat(), { maxBuffer: 1 << 26 });

async function height(file) {
  const { stdout } = await magick(file, "-format", "%h", "info:");
  return Number(stdout);
}

async function renderPose(page, dir, name, options) {
  const url = await page.evaluate((input) => window.renderPose(input), options);
  const file = path.join(dir, `${name}.png`);
  await writeFile(file, Buffer.from(url.split(",")[1], "base64"));
  return file;
}

// Cuts the figure out of the key colour and puts it on the sheet colour.
async function cutOut(file, background) {
  const out = file.replace(".png", "-cut.png");
  await magick(
    file,
    "-trim",
    "+repage",
    "-fill",
    background,
    "-opaque",
    KEY,
    out,
  );
  return out;
}

async function label(text, width, dir, name) {
  const file = path.join(dir, `${name}-label.png`);
  await magick(
    "-background",
    SHEET,
    "-fill",
    "#f0dc9a",
    "-font",
    FONT,
    "-pointsize",
    "22",
    "-size",
    `${width}x34`,
    "-gravity",
    "center",
    `label:${text}`,
    file,
  );
  return file;
}

async function pairCell(page, dir, pair, zoom, index) {
  const model = await cutOut(
    await renderPose(page, dir, `pair-${index}`, {
      clip: pair.clip,
      time: pair.time,
      board: false,
      background: KEY,
      zoom,
    }),
    SHEET,
  );
  const modelHeight = await height(model);
  const sprite = path.join(dir, `sprite-${index}.png`);
  await magick(
    path.join(IMAGES, pair.sprite),
    "-trim",
    "+repage",
    "-filter",
    "box",
    "-resize",
    `x${modelHeight}`,
    "-background",
    SHEET,
    "-flatten",
    sprite,
  );
  const cell = path.join(dir, `cell-${index}.png`);
  await magick(
    "-background",
    SHEET,
    sprite,
    "-size",
    `4x${modelHeight}`,
    `xc:${SHEET}`,
    model,
    "-gravity",
    "south",
    "+append",
    "-filter",
    "point",
    "-resize",
    "500%",
    "-bordercolor",
    SHEET,
    "-border",
    "18",
    cell,
  );
  const { stdout } = await magick(cell, "-format", "%w", "info:");
  const caption = await label(
    `${pair.label}: Sprite | Modell`,
    Number(stdout),
    dir,
    `pair-${index}`,
  );
  await magick(caption, cell, "-append", cell);
  return cell;
}

async function clipRow(page, dir) {
  const cells = [];
  for (const [clip, time] of CLIPS) {
    const file = await cutOut(
      await renderPose(page, dir, `clip-${clip}`, {
        clip,
        time,
        board: true,
        background: KEY,
      }),
      GAME,
    );
    const framed = path.join(dir, `clip-${clip}-cell.png`);
    await magick(
      file,
      "-background",
      GAME,
      "-gravity",
      "south",
      "-extent",
      "60x80",
      "-filter",
      "point",
      "-resize",
      "400%",
      framed,
    );
    const caption = await label(clip, 240, dir, `clip-${clip}`);
    await magick(framed, caption, "-append", framed);
    cells.push(framed);
  }
  const row = path.join(dir, "clips.png");
  await magick(
    "-background",
    SHEET,
    cells.slice(0, 6),
    "+append",
    path.join(dir, "clips-a.png"),
  );
  await magick(
    "-background",
    SHEET,
    cells.slice(6),
    "+append",
    path.join(dir, "clips-b.png"),
  );
  await magick(
    "-background",
    SHEET,
    path.join(dir, "clips-a.png"),
    path.join(dir, "clips-b.png"),
    "-append",
    row,
  );
  return row;
}

async function main() {
  const { values } = parseArgs({
    options: {
      out: { type: "string" },
      title: { type: "string", default: "Figur v2" },
    },
  });
  if (!values.out) throw new Error("--out <datei.png> fehlt");
  await ensureServer();
  const dir = await mkdtemp(path.join(tmpdir(), "likeness-"));
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({
      viewport: { width: 200, height: 200 },
    });
    await page.goto(new URL("tools/art/likeness.html", GAME_URL).href);
    await page.waitForFunction(() => window.likenessReady === true, null, {
      timeout: 30000,
    });
    const native = await cutOut(
      await renderPose(page, dir, "native", {
        clip: "roll",
        board: false,
        background: KEY,
      }),
      SHEET,
    );
    // The outline adds one pixel above and below; the figure itself is drawn 64 px tall.
    const zoom = (FIGURE_HEIGHT - 2) / ((await height(native)) - 2);
    const pairs = [];
    for (const [index, pair] of PAIRS.entries())
      pairs.push(await pairCell(page, dir, pair, zoom, index));
    const top = path.join(dir, "pairs.png");
    await magick(
      "-background",
      SHEET,
      pairs,
      "-gravity",
      "south",
      "+append",
      top,
    );
    const title = await label(
      `${values.title}: oben 64 px hoch (Sprite links, Modell rechts), unten alle Clips in Spielgröße mit Brett`,
      1600,
      dir,
      "title",
    );
    await magick(
      "-background",
      SHEET,
      title,
      top,
      await clipRow(page, dir),
      "-gravity",
      "center",
      "-append",
      values.out,
    );
    process.stdout.write(
      `${JSON.stringify({ out: values.out, zoom, nativeHeight: await height(native) })}\n`,
    );
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error}\n`);
  process.exit(1);
});
