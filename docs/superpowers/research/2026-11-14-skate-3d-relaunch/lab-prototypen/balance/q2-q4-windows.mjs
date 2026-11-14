// Q2 jump timing windows, Q3 preview time, Q4 human-like survival. Read-only against the game modules.
import {
  Run,
  FIXED_STEP,
  PHYSICS,
  planJump,
  cloneRun,
  supportOf,
  nextRequired,
  nearEdge,
  farEdge,
  riderPosition,
  sideCameraWidth,
  quantile,
  markdownTable,
  gaussianSource,
  dispersedSeeds,
} from "./lib.mjs";

const TICK_MS = 1000 / 60;
const BANDS = [
  [8.5, 15],
  [15, 22],
  [22, 30],
  [30, 36.01],
];
const bandLabel = (speed) => {
  const band =
    BANDS.find(([lo, hi]) => speed >= lo && speed < hi) || BANDS.at(-1);
  return `${band[0]}-${Math.floor(band[1])}`;
};
const fmt = (values, digits = 0) =>
  values.length
    ? `${quantile(values, 0.5).toFixed(digits)} (${quantile(values, 0.1).toFixed(digits)}-${quantile(values, 0.9).toFixed(digits)})`
    : "-";
const recentre = (run) => Math.max(-1, Math.min(1, -run.x * 2));

// Distance and speed depend only on time, so screen visibility can be solved on a timeline.
const TIMELINE_TICKS = 60 * 130;
const speedAt = new Float64Array(TIMELINE_TICKS + 1),
  distanceAt = new Float64Array(TIMELINE_TICKS + 1);
{
  let time = 0,
    distance = 0;
  speedAt[0] = PHYSICS.baseSpeed;
  for (let i = 1; i <= TIMELINE_TICKS; i++) {
    time += FIXED_STEP;
    speedAt[i] = Math.min(
      PHYSICS.maxSpeed,
      PHYSICS.baseSpeed + time * PHYSICS.acceleration,
    );
    distance += speedAt[i] * FIXED_STEP;
    distanceAt[i] = distance;
  }
}
function firstVisibleTick(position, aspect, beforeTick) {
  for (let tick = Math.max(0, beforeTick - 600); tick <= beforeTick; tick++) {
    if (
      position - distanceAt[tick] <=
      0.65 * sideCameraWidth(aspect, speedAt[tick])
    )
      return tick;
  }
  return beforeTick;
}

// For a run standing on a surface: which press ticks cross to a forward surface, per constant air-steer axis?
function jumpWindow(base, axes, groundPolicy = () => 0, step = 1) {
  const surfaceId = base.support,
    walker = cloneRun(base),
    results = [];
  for (let offset = 0; offset < 400; offset++) {
    if (walker.dead || (walker.support === null && walker.coyote <= 0)) break;
    if (walker.support !== null && walker.support !== surfaceId) break;
    if (offset % step === 0) {
      const entry = { offset, position: riderPosition(walker), ok: {} };
      for (const axis of axes) {
        const probe = cloneRun(walker);
        probe.jump(false);
        let landed = false;
        for (let t = 0; t < 220 && !probe.dead; t++) {
          probe.steer(axis);
          probe.tick(FIXED_STEP);
          if (probe.support !== null && probe.didJump === false && t > 2) {
            landed = probe.support !== surfaceId;
            break;
          }
        }
        entry.ok[axis] = landed;
      }
      results.push(entry);
    }
    walker.steer(groundPolicy(walker));
    walker.tick(FIXED_STEP);
  }
  return results;
}

function measureWindows(seedCount, seconds) {
  const rows = [];
  for (const seed of dispersedSeeds(seedCount)) {
    const run = new Run(seed);
    let current = run.support,
      tick = 0;
    while (!run.dead && run.time < seconds) {
      if (planJump(run, false)?.jump) run.jump(false);
      run.steer(recentre(run));
      run.tick(FIXED_STEP);
      tick++;
      if (run.support !== null && run.support !== current) {
        current = run.support;
        const surface = supportOf(run),
          target = nextRequired(run, surface);
        if (!target) continue;
        const window = jumpWindow(run, [0, -1, 1]);
        const straight = window.filter((e) => e.ok[0]),
          any = window.filter((e) => e.ok[0] || e.ok[-1] || e.ok[1]);
        const row = {
          speed: run.speed,
          motif: target.motif,
          straightMs: straight.length * TICK_MS,
          anyMs: any.length * TICK_MS,
          surfaceMs: window.length * TICK_MS,
        };
        if (straight.length) {
          const ideal = straight[Math.floor(straight.length / 2)],
            latest = straight.at(-1);
          row.idealBeforeEdge = farEdge(surface) - ideal.position;
          row.latestBeforeEdge = farEdge(surface) - latest.position;
          row.preview = {};
          for (const aspect of [1.6, 2.16, 0.46]) {
            const latestTick = tick + latest.offset;
            row.preview[aspect] = {
              near:
                (latestTick -
                  firstVisibleTick(nearEdge(target), aspect, latestTick)) /
                60,
              far:
                (latestTick -
                  firstVisibleTick(farEdge(target), aspect, latestTick)) /
                60,
            };
          }
        }
        rows.push(row);
      }
    }
  }
  return rows;
}

function humanRun(seed, sigmaMs, airCorrection) {
  const gauss = gaussianSource((seed ^ 0x51ed27) >>> 0),
    run = new Run(seed);
  const ground = airCorrection ? recentre : () => 0;
  let current = null,
    plannedTick = null,
    tick = 0,
    jumpedAt = null,
    airAxis = 0,
    lastSurface = supportOf(run),
    killer = "";
  while (!run.dead && run.time < 90) {
    if (run.support !== null && run.support !== current) {
      current = run.support;
      lastSurface = supportOf(run);
      jumpedAt = null;
      airAxis = 0;
      const offsets = jumpWindow(run, [0], ground, 2)
        .filter((e) => e.ok[0])
        .map((e) => e.offset);
      const ideal = offsets.length
        ? offsets[Math.floor(offsets.length / 2)]
        : 0;
      plannedTick =
        tick + Math.max(0, Math.round(ideal + (gauss() * sigmaMs) / TICK_MS));
    }
    if (plannedTick !== null && tick >= plannedTick) {
      run.jump(false);
      plannedTick = null;
      jumpedAt = tick;
    }
    let axis = run.support !== null ? ground(run) : airAxis;
    if (
      airCorrection &&
      run.support === null &&
      jumpedAt !== null &&
      tick === jumpedAt + 15
    ) {
      airAxis = 0;
      for (const candidate of [0, -1, 1]) {
        const probe = cloneRun(run);
        let landed = false;
        for (let t = 0; t < 200 && !probe.dead; t++) {
          probe.steer(candidate);
          probe.tick(FIXED_STEP);
          if (probe.support !== null) {
            landed = true;
            break;
          }
        }
        if (landed) {
          airAxis = candidate;
          break;
        }
      }
      axis = airAxis;
    }
    run.steer(axis);
    run.tick(FIXED_STEP);
    tick++;
  }
  if (run.dead && lastSurface)
    killer = nextRequired(run, lastSurface)?.motif || "unknown";
  return {
    survived: run.time,
    dead: run.dead,
    speed: run.speed,
    killer,
    score: run.score,
  };
}

const windows = measureWindows(Number(process.env.SEEDS || 60), 60);
console.log(
  `### Q2 jump-press windows (bot on lower route, ${windows.length} jumps)`,
);
console.log(
  markdownTable(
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
    BANDS.map((band) => {
      const label = bandLabel(band[0]),
        rows = windows.filter((r) => bandLabel(r.speed) === label);
      return [
        label,
        rows.length,
        fmt(rows.map((r) => r.straightMs)),
        fmt(rows.map((r) => r.anyMs)),
        (
          (100 * rows.filter((r) => !r.straightMs).length) /
          rows.length
        ).toFixed(1) + " %",
        fmt(
          rows
            .filter((r) => r.idealBeforeEdge !== undefined)
            .map((r) => r.idealBeforeEdge),
          1,
        ),
        fmt(
          rows
            .filter((r) => r.latestBeforeEdge !== undefined)
            .map((r) => r.latestBeforeEdge),
          1,
        ),
        fmt(rows.map((r) => r.surfaceMs)),
      ];
    }),
  ),
);
console.log("\n### Q2 by target motif at top speed band 30-36");
const top = windows.filter((r) => r.speed >= 30);
console.log(
  markdownTable(
    [
      "target motif",
      "jumps",
      "window no steering ms",
      "with best air steer ms",
      "no straight window",
    ],
    [...new Set(top.map((r) => r.motif))].sort().map((motif) => {
      const rows = top.filter((r) => r.motif === motif);
      return [
        motif,
        rows.length,
        fmt(rows.map((r) => r.straightMs)),
        fmt(rows.map((r) => r.anyMs)),
        (
          (100 * rows.filter((r) => !r.straightMs).length) /
          rows.length
        ).toFixed(1) + " %",
      ];
    }),
  ),
);
console.log(
  "\n### Q3 preview: seconds between the landing surface entering the screen and the LATEST viable press (median, p10-p90)",
);
console.log(
  markdownTable(
    [
      "speed m/s",
      "near edge 16:10",
      "far edge 16:10",
      "near edge phone landscape",
      "near edge phone portrait",
    ],
    BANDS.map((band) => {
      const label = bandLabel(band[0]),
        rows = windows.filter((r) => bandLabel(r.speed) === label && r.preview);
      return [
        label,
        fmt(
          rows.map((r) => r.preview[1.6].near),
          2,
        ),
        fmt(
          rows.map((r) => r.preview[1.6].far),
          2,
        ),
        fmt(
          rows.map((r) => r.preview[2.16].near),
          2,
        ),
        fmt(
          rows.map((r) => r.preview[0.46].near),
          2,
        ),
      ];
    }),
  ),
);
const riderUnits = 1.92 * 1.65;
console.log(
  "\n### Q3 rider height on screen (CSS px), model 1.92 x scale 1.65 = " +
    riderUnits.toFixed(2) +
    " units",
);
console.log(
  markdownTable(
    ["viewport", "at 8.5 m/s", "at 36 m/s"],
    [
      [1440, 900],
      [844, 390],
      [390, 844],
    ].map(([w, h]) => [
      `${w}x${h}`,
      ...[8.5, 36].map(
        (v) =>
          ((riderUnits / sideCameraWidth(w / h, v)) * w).toFixed(0) +
          " px (view " +
          sideCameraWidth(w / h, v).toFixed(1) +
          " u)",
      ),
    ]),
  ),
);

console.log("\n### Q4 human-like survival (cap 90 s)");
const humanSeeds = dispersedSeeds(Number(process.env.HUMAN_SEEDS || 80)),
  humanRows = [];
for (const airCorrection of [false, true])
  for (const sigma of [40, 80, 120, 160]) {
    const results = humanSeeds.map((seed) =>
        humanRun(seed, sigma, airCorrection),
      ),
      deaths = results.filter((r) => r.dead);
    const killers = {};
    for (const r of deaths) killers[r.killer] = (killers[r.killer] || 0) + 1;
    humanRows.push([
      airCorrection ? "air correction after 250 ms" : "no steering",
      sigma,
      fmt(
        results.map((r) => r.survived),
        1,
      ),
      ((100 * (results.length - deaths.length)) / results.length).toFixed(0) +
        " %",
      deaths.length
        ? fmt(
            deaths.map((r) => r.speed),
            1,
          )
        : "-",
      fmt(results.map((r) => r.score)),
      Object.entries(killers)
        .sort((a, b) => b[1] - a[1])
        .map(([k, n]) => `${k} ${Math.round((100 * n) / deaths.length)}%`)
        .join(", "),
    ]);
  }
console.log(
  markdownTable(
    [
      "bot",
      "timing sigma ms",
      "survival s",
      "reached 90 s",
      "speed at death m/s",
      "score",
      "killed while aiming at",
    ],
    humanRows,
  ),
);
