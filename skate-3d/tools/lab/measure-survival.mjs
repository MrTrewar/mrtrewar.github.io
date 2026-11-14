// Q4 human-like survival: the bot presses at the ideal tick plus Gaussian timing noise.
import {
  Run,
  FIXED_STEP,
  MS_PER_TICK,
  cloneRun,
  nextRequired,
  recentre,
  supportOf,
} from "./course.mjs";
import { jumpWindow } from "./jump-window.mjs";
import {
  countBy,
  dispersedSeeds,
  formatSummary,
  gaussianSource,
  markdownTable,
  percent,
  quantile,
  shareList,
} from "./stats.mjs";

export const SIGMAS_MS = Object.freeze([40, 80, 120, 160]);
const CAP_SECONDS = 90;
const AIR_CORRECTION_TICKS = 15;

// Steer axis (0, -1, 1 in that order) that still lands somewhere, or 0.
function correctingAxis(run) {
  for (const candidate of [0, -1, 1]) {
    const probe = cloneRun(run);
    for (let tick = 0; tick < 200 && !probe.dead; tick++) {
      probe.steer(candidate);
      probe.tick(FIXED_STEP);
      if (probe.support !== null) return candidate;
    }
  }
  return 0;
}

function plannedPressTick(run, tick, ground, noise, sigmaMs) {
  const offsets = jumpWindow(run, [0], ground, 2)
    .filter((entry) => entry.ok[0])
    .map((entry) => entry.offset);
  const ideal = offsets.length ? offsets[Math.floor(offsets.length / 2)] : 0;
  return (
    tick + Math.max(0, Math.round(ideal + (noise() * sigmaMs) / MS_PER_TICK))
  );
}

export function humanRun(seed, sigmaMs, airCorrection) {
  const noise = gaussianSource((seed ^ 0x51ed27) >>> 0);
  const run = new Run(seed);
  const ground = airCorrection ? recentre : () => 0;
  let current = null;
  let plannedTick = null;
  let tick = 0;
  let jumpedAt = null;
  let airAxis = 0;
  let lastSurface = supportOf(run);
  while (!run.dead && run.time < CAP_SECONDS) {
    if (run.support !== null && run.support !== current) {
      current = run.support;
      lastSurface = supportOf(run);
      jumpedAt = null;
      airAxis = 0;
      plannedTick = plannedPressTick(run, tick, ground, noise, sigmaMs);
    }
    if (plannedTick !== null && tick >= plannedTick) {
      run.jump(false);
      plannedTick = null;
      jumpedAt = tick;
    }
    const correcting =
      airCorrection &&
      run.support === null &&
      jumpedAt !== null &&
      tick === jumpedAt + AIR_CORRECTION_TICKS;
    if (correcting) airAxis = correctingAxis(run);
    run.steer(run.support !== null && !correcting ? ground(run) : airAxis);
    run.tick(FIXED_STEP);
    tick++;
  }
  const killer =
    run.dead && lastSurface
      ? nextRequired(run, lastSurface)?.motif || "unknown"
      : "";
  return {
    survived: run.time,
    dead: run.dead,
    speed: run.speed,
    killer,
    score: run.score,
  };
}

export function measureSurvival({ seeds = 80 } = {}) {
  const seedList = dispersedSeeds(seeds);
  const rows = [];
  const metrics = {};
  for (const airCorrection of [false, true]) {
    for (const sigma of SIGMAS_MS) {
      const results = seedList.map((seed) =>
        humanRun(seed, sigma, airCorrection),
      );
      const deaths = results.filter((result) => result.dead);
      if (!airCorrection)
        metrics[`survivalSigma${sigma}`] = quantile(
          results.map((result) => result.survived),
          0.5,
        );
      rows.push([
        airCorrection ? "air correction after 250 ms" : "no steering",
        sigma,
        formatSummary(
          results.map((result) => result.survived),
          1,
        ),
        percent(results.length - deaths.length, results.length, 0),
        deaths.length
          ? formatSummary(
              deaths.map((result) => result.speed),
              1,
            )
          : "-",
        formatSummary(results.map((result) => result.score)),
        deaths.length
          ? shareList(countBy(deaths, (result) => result.killer))
          : "",
      ]);
    }
  }
  const markdown = [
    `### Q4 human-like survival (cap ${CAP_SECONDS} s, ${seeds} seeds)`,
    markdownTable(
      [
        "bot",
        "timing sigma ms",
        "survival s",
        `reached ${CAP_SECONDS} s`,
        "speed at death m/s",
        "score",
        "killed while aiming at",
      ],
      rows,
    ),
  ].join("\n");
  return { id: "survival", markdown, metrics };
}
