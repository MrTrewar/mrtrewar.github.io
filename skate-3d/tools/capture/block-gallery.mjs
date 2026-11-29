// Phase 5 part 2: the course blocks that a world's own chunks do not use (crumbling plate and
// spring pad live in jungle chunks) still have a form in Neon and Dunes. This tool shows each
// block in a world: it rides into the world (?world=), then draws one block of a generated
// course with its neighbours in front of the rider and takes a picture (the run is frozen, the
// deterministic page only moves when told to).
// node skate-3d/tools/capture/block-gallery.mjs --out <ordner> [--world neon,dunes]
//   [--size desk,land,phone] [--blocks kicker,slope,crumble,crumble-shake,mushroom,mover,block]
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";

import {
  GAME_URL,
  VIEWPORTS,
  ensureServer,
  launchBrowser,
  newGamePage,
} from "../browser/launch.mjs";
import { deterministicPage } from "./page-scripts.mjs";
import { installPhase4Bot } from "./phase4-bot.mjs";

// Seed 7 has every block (crumble and spring in the jungle part, two low obstacles) by 6 km.
const COURSE = Object.freeze({ seed: 7, metres: 6000 });

// Runs in the page: draws the first `motif` of the course 7 m ahead of the rider at his height.
async function drawBlock({ motif, seed, metres, idBase }) {
  const { courseWithProps } = await import("./tools/lab/course-windows.mjs");
  const scene = await import("./render/scene.mjs");
  const course = courseWithProps(seed, metres);
  const run = window.inspect();
  const wantsProp = motif === "block";
  const shake = motif === "crumble-shake";
  const kind = shake ? "crumble" : motif;
  const anchor = wantsProp
    ? course.props.find((prop) => prop.type === "block")
    : course.surfaces.find((surface) => surface.motif === kind);
  if (!anchor) return false;
  const shiftAt =
    run.distance + 7 - anchor.at + (wantsProp ? 0 : anchor.length / 2);
  const shiftY = run.y - anchor.y;
  const near = (thing) => Math.abs(thing.at - anchor.at) < 30;
  const surfaces = course.surfaces.filter(near).map((surface, index) => ({
    ...surface,
    // Fresh ids per picture: the play layer caches the parts of a surface by id.
    id: idBase + index,
    at: surface.at + shiftAt,
    y: surface.y + shiftY,
    endY: surface.endY === undefined ? undefined : surface.endY + shiftY,
    touched: shake && surface === anchor ? run.time - 0.2 : surface.touched,
  }));
  const props = course.props
    .filter(near)
    .filter((prop) => prop.type !== "gate")
    .map((prop) => ({
      ...prop,
      at: prop.at + shiftAt,
      y: prop.y + shiftY,
    }));
  const scroll = Math.round(run.distance * 16) / 16;
  scene.view.world.syncSurfaces(surfaces, scroll, run.time);
  scene.view.props.sync(props, scroll, run.time, scene.view.world.index);
  scene.renderFrame();
  return true;
}

function readOptions() {
  const { values } = parseArgs({
    options: {
      out: { type: "string" },
      world: { type: "string", default: "neon,dunes" },
      size: { type: "string", default: "desk,land,phone" },
      blocks: {
        type: "string",
        default: "kicker,slope,crumble,crumble-shake,mushroom,mover,block",
      },
    },
  });
  if (!values.out) throw new Error("--out <ordner> fehlt");
  const list = (text) => text.split(",").map((item) => item.trim());
  return {
    out: path.resolve(values.out),
    worlds: list(values.world),
    sizes: list(values.size),
    blocks: list(values.blocks),
  };
}

async function gallery(browser, world, size, options) {
  const { context, page, errors } = await newGamePage(
    browser,
    { ...VIEWPORTS[size], deviceScaleFactor: size === "desk" ? 1 : 3 },
    [[deterministicPage, 7]],
  );
  await page.goto(`${GAME_URL}?seed=${COURSE.seed}&world=${world}&angel=off`, {
    waitUntil: "networkidle",
  });
  await page.waitForSelector("#start:not([disabled])", { timeout: 30000 });
  await page.evaluate(installPhase4Bot);
  await page.evaluate(() => window.advanceFrames(10));
  await page.click("#start");
  // A calm moment on a deck: no flight, nothing ahead in the way of the picture.
  await page.evaluate(() =>
    window.botUntil("r.time > 2 && r.support !== null", 900, 0),
  );
  const taken = [];
  for (const motif of options.blocks) {
    const idBase = 900000 + options.blocks.indexOf(motif) * 1000;
    const drawn = await page.evaluate(drawBlock, { motif, idBase, ...COURSE });
    if (!drawn) continue;
    const file = `${size}-${world}-block-${motif}.png`;
    await page.screenshot({ path: path.join(options.out, file) });
    taken.push(file);
  }
  await context.close();
  return { taken, errors };
}

const options = readOptions();
await ensureServer();
await mkdir(options.out, { recursive: true });
const browser = await launchBrowser();
try {
  for (const world of options.worlds)
    for (const size of options.sizes) {
      const { taken, errors } = await gallery(browser, world, size, options);
      process.stdout.write(
        `${world} ${size}: ${taken.length} Bilder, Fehler: ${errors.length} ${errors.slice(0, 2).join(" | ")}\n`,
      );
    }
} finally {
  await browser.close();
}
