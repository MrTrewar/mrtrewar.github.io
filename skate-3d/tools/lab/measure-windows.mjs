// Q2 jump timing windows and Q3 preview time (how early the target is on screen).
import {
  Run,
  FIXED_STEP,
  MS_PER_TICK,
  SPEED_BANDS,
  TOP_BAND,
  bandOf,
  farEdge,
  nearEdge,
  nextRequired,
  planJump,
  recentre,
  REFERENCE_SCREENS,
  VIEW_WIDTHS,
  chooseGrid,
  supportOf,
} from "./course.mjs";
import { firstVisibleTick, jumpWindow } from "./jump-window.mjs";
import {
  dispersedSeeds,
  formatSummary,
  markdownTable,
  percent,
  quantile,
} from "./stats.mjs";

const RIDER_UNITS = 1.92 * 1.65;

function windowRow(run, tick, surface, target) {
  const window = jumpWindow(run, [0, -1, 1]);
  const straight = window.filter((entry) => entry.ok[0]);
  const any = window.filter(
    (entry) => entry.ok[0] || entry.ok[-1] || entry.ok[1],
  );
  const row = {
    speed: run.speed,
    motif: target.motif,
    straightMs: straight.length * MS_PER_TICK,
    anyMs: any.length * MS_PER_TICK,
    surfaceMs: window.length * MS_PER_TICK,
  };
  if (!straight.length) return row;
  const ideal = straight[Math.floor(straight.length / 2)];
  const latest = straight.at(-1);
  const latestTick = tick + latest.offset;
  row.idealBeforeEdge = farEdge(surface) - ideal.position;
  row.latestBeforeEdge = farEdge(surface) - latest.position;
  row.preview = Object.fromEntries(
    Object.entries(VIEW_WIDTHS).map(([name, aspect]) => [
      name,
      {
        near:
          (latestTick -
            firstVisibleTick(nearEdge(target), aspect, latestTick)) /
          60,
        far:
          (latestTick - firstVisibleTick(farEdge(target), aspect, latestTick)) /
          60,
      },
    ]),
  );
  return row;
}

export function collectWindows(seedCount, seconds) {
  const rows = [];
  for (const seed of dispersedSeeds(seedCount)) {
    const run = new Run(seed);
    let current = run.support;
    let tick = 0;
    while (!run.dead && run.time < seconds) {
      if (planJump(run, false)?.jump) run.jump(false);
      run.steer(recentre(run));
      run.tick(FIXED_STEP);
      tick++;
      if (run.support === null || run.support === current) continue;
      current = run.support;
      const surface = supportOf(run);
      const target = nextRequired(run, surface);
      if (target) rows.push(windowRow(run, tick, surface, target));
    }
  }
  return rows;
}

const defined = (rows, key) =>
  rows.filter((row) => row[key] !== undefined).map((row) => row[key]);

function bandTable(rows) {
  return markdownTable(
    [
      "speed m/s",
      "jumps",
      "window no steering ms",
      "window with best air steer ms",
      "no straight window at all",
      "ideal press: m before edge",
      "latest press: m before edge",
      "time on surface ms",
    ],
    SPEED_BANDS.map(({ label }) => {
      const band = rows.filter((row) => bandOf(row.speed) === label);
      return [
        label,
        band.length,
        formatSummary(band.map((row) => row.straightMs)),
        formatSummary(band.map((row) => row.anyMs)),
        percent(band.filter((row) => !row.straightMs).length, band.length),
        formatSummary(defined(band, "idealBeforeEdge"), 1),
        formatSummary(defined(band, "latestBeforeEdge"), 1),
        formatSummary(band.map((row) => row.surfaceMs)),
      ];
    }),
  );
}

function motifTable(topRows) {
  return markdownTable(
    [
      "target motif",
      "jumps",
      "window no steering ms",
      "with best air steer ms",
      "no straight window",
    ],
    [...new Set(topRows.map((row) => row.motif))].sort().map((motif) => {
      const rows = topRows.filter((row) => row.motif === motif);
      return [
        motif,
        rows.length,
        formatSummary(rows.map((row) => row.straightMs)),
        formatSummary(rows.map((row) => row.anyMs)),
        percent(rows.filter((row) => !row.straightMs).length, rows.length),
      ];
    }),
  );
}

function previewTable(rows) {
  return markdownTable(
    [
      "speed m/s",
      "near edge 16:10",
      "far edge 16:10",
      "near edge phone landscape",
      "near edge phone portrait",
    ],
    SPEED_BANDS.map(({ label }) => {
      const band = rows.filter(
        (row) => bandOf(row.speed) === label && row.preview,
      );
      const pick = (aspect, edge) =>
        formatSummary(
          band.map((row) => row.preview[aspect][edge]),
          2,
        );
      return [
        label,
        pick("desk", "near"),
        pick("desk", "far"),
        pick("land", "near"),
        pick("phone", "near"),
      ];
    }),
  );
}

function riderHeightTable() {
  return markdownTable(
    ["screen", "device pixels per game pixel", "view width", "rider height"],
    Object.entries(REFERENCE_SCREENS).map(([name, screen]) => {
      const grid = chooseGrid(screen);
      const riderGamePixels = RIDER_UNITS * 16;
      return [
        `${name} ${screen.cssWidth}x${screen.cssHeight} @${screen.devicePixelRatio}x`,
        grid.scale,
        `${grid.unitsWide} u`,
        `${riderGamePixels.toFixed(0)} game px = ${((riderGamePixels * grid.scale) / screen.devicePixelRatio).toFixed(0)} CSS px`,
      ];
    }),
  );
}

export function measureWindows({ seeds = 60, seconds = 60 } = {}) {
  const rows = collectWindows(seeds, seconds);
  const top = rows.filter((row) => row.speed >= TOP_BAND.low);
  const topPreview = top
    .filter((row) => row.preview)
    .map((row) => row.preview.desk.near);
  const markdown = [
    `### Q2 jump-press windows (bot on lower route, ${rows.length} jumps)`,
    bandTable(rows),
    `\n### Q2 by target motif at top speed band ${TOP_BAND.label}`,
    motifTable(top),
    "\n### Q3 preview: seconds between the landing surface entering the screen and the LATEST viable press (median, p10-p90)",
    previewTable(rows),
    `\n### Q3 rider height on screen (fixed zoom), model 1.92 x scale 1.65 = ${RIDER_UNITS.toFixed(2)} units`,
    riderHeightTable(),
  ].join("\n");
  const straightWindows = rows.map((row) => row.straightMs);
  return {
    id: "windows",
    markdown,
    metrics: {
      minJumpWindowMs: Math.min(...straightWindows),
      jumpWindowP10Ms: quantile(straightWindows, 0.1),
      previewNearTopP10: quantile(topPreview, 0.1),
      previewNearTopP50: quantile(topPreview, 0.5),
    },
  };
}
