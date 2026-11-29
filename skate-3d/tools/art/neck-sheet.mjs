// Neck sheet (angel mode round 2): head, neck and collar of rider v2 in every clip, close up
// (zoom, drawn through the game's sprite pipeline) and at game size, next to the head of
// player_body_idle.png. With the angel pose when the page offers it (window.renderAngel).
// node skate-3d/tools/art/neck-sheet.mjs --out <file.png> [--title "Hals nachher"]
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
const FONT = process.env.SHEET_FONT || "/System/Library/Fonts/Geneva.ttf";
const KEY = "#ff00ff";
const SHEET = "#173f3c";
const CLIPS = [
  ["roll", 0],
  ["push", 0.25],
  ["crouch", 0],
  ["air", 0.25],
  ["land", 0.08],
  ["bail", 0.17],
  ["grind-fifty", 0],
  ["brake", 0],
];
// Close-up window: 2.5 × the game size around 3.55 units above the wheels (shoulders to crown).
const ZOOM = 2.5;
const CENTER = 3.55;
const magick = (...args) => run("magick", args.flat(), { maxBuffer: 1 << 26 });

async function save(dir, name, url) {
  const file = path.join(dir, `${name}.png`);
  await writeFile(file, Buffer.from(url.split(",")[1], "base64"));
  return file;
}

async function label(dir, name, text, width) {
  const file = path.join(dir, `${name}-label.png`);
  await magick(
    ["-background", SHEET, "-fill", "#f0dc9a", "-font", FONT],
    ["-pointsize", "18", "-size", `${width}x28`, "-gravity", "center"],
    [`label:${text}`, file],
  );
  return file;
}

// One cell: the close-up scaled ×3 over the game-size head scaled ×6 (both cut from the key).
async function cell(dir, name, closeUrl, gameUrl) {
  const close = await save(dir, `${name}-close`, closeUrl);
  const game = await save(dir, `${name}-game`, gameUrl);
  const out = path.join(dir, `${name}-cell.png`);
  await magick(
    [close, "-fill", SHEET, "-opaque", KEY, "-filter", "point"],
    ["-resize", "300%", path.join(dir, `${name}-c.png`)],
  );
  // Game size: the top 34 rows of the trimmed figure hold head, neck and shoulders.
  await magick(
    [game, "-fill", SHEET, "-opaque", KEY, "-trim", "+repage"],
    ["-gravity", "north", "-background", SHEET, "-extent", "40x30"],
    ["-filter", "point", "-resize", "720%", path.join(dir, `${name}-g.png`)],
  );
  const caption = await label(dir, name, name, 288);
  await magick(
    ["-background", SHEET, "-gravity", "center"],
    [path.join(dir, `${name}-c.png`), path.join(dir, `${name}-g.png`)],
    [caption, "-append", out],
  );
  return out;
}

async function spriteCell(dir) {
  const out = path.join(dir, "sprite-cell.png");
  await magick(
    [path.join(IMAGES, "player_body_idle.png"), "-trim", "+repage"],
    ["-gravity", "north", "-crop", "100%x42%+0+0", "+repage"],
    ["-filter", "box", "-resize", "288x", "-background", SHEET, "-flatten"],
    out,
  );
  const caption = await label(dir, "sprite", "Sprite (Original)", 288);
  await magick("-background", SHEET, out, caption, "-append", out);
  return out;
}

async function main() {
  const { values } = parseArgs({
    options: {
      out: { type: "string" },
      title: { type: "string", default: "Hals" },
    },
  });
  if (!values.out) throw new Error("--out <datei.png> fehlt");
  await ensureServer();
  const dir = await mkdtemp(path.join(tmpdir(), "neck-"));
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({
      viewport: { width: 200, height: 200 },
    });
    await page.goto(new URL("tools/art/likeness.html", GAME_URL).href);
    await page.waitForFunction(() => window.likenessReady === true, null, {
      timeout: 30000,
    });
    const draw = (options) =>
      page.evaluate((input) => window.renderPose(input), {
        board: false,
        background: KEY,
        ...options,
      });
    const cells = [await spriteCell(dir)];
    for (const [clip, time] of CLIPS) {
      const closeUrl = await draw({ clip, time, zoom: ZOOM, center: CENTER });
      cells.push(await cell(dir, clip, closeUrl, await draw({ clip, time })));
    }
    const angel = await page.evaluate(() => typeof window.renderAngel);
    if (angel === "function") {
      for (const time of [0, 0.25]) {
        const pose = (zoom, center) =>
          page.evaluate((input) => window.renderAngel(input), {
            time,
            zoom,
            center,
            background: KEY,
          });
        cells.push(
          await cell(
            dir,
            `engel-${time}`,
            await pose(ZOOM, CENTER),
            await pose(1),
          ),
        );
      }
    }
    const rows = [];
    for (let index = 0; index < cells.length; index += 6) {
      const row = path.join(dir, `row-${index}.png`);
      await magick(
        ["-background", SHEET, "-gravity", "north"],
        [...cells.slice(index, index + 6), "+append", row],
      );
      rows.push(row);
    }
    const title = await label(
      dir,
      "title",
      `${values.title}: oben Nahansicht (×${ZOOM}), unten Spielgröße (je Spiel-Pixel 7×7)`,
      1760,
    );
    await magick(["-background", SHEET, title, ...rows, "-append", values.out]);
    process.stdout.write(
      `${JSON.stringify({ out: values.out, cells: cells.length })}\n`,
    );
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error}\n`);
  process.exit(1);
});
