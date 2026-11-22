// Survival of a bot that aims at the middle of every take-off interval with a Gaussian timing
// error (σ in ms), taps a flip in every flight and never pushes (section 11 "Überleben").
import { TEMPO } from "../../sim/constants.mjs";
import { FIXED_STEP, Run, supportOf } from "./run-copy.mjs";
import { planTakeoff } from "./plan.mjs";
import { dispersedSeeds, gaussianSource, markdownTable, quantile } from "./stats.mjs";

export const SIGMAS = Object.freeze([80, 120, 160]);
const FLIP_TICK = 3;

export function survive(seed, sigmaMs, limitSeconds) {
  const run = new Run(seed);
  const noise = gaussianSource(seed ^ (sigmaMs * 7919));
  let planned = null;
  let airTicks = 0;
  while (!run.dead && run.time < limitSeconds) {
    const support = supportOf(run);
    if (support && planned?.support !== support.id) {
      const plan = planTakeoff(run, false, (noise() * sigmaMs) / 1000);
      planned = { support: support.id, pressAt: plan?.pressAt ?? Infinity };
    }
    const onGround = run.support !== null || run.coyote > 0;
    run.setAction("jump", onGround && planned !== null && run.distance >= planned.pressAt);
    airTicks = run.support === null ? airTicks + 1 : 0;
    run.setAction("flip", run.didJump && airTicks === FLIP_TICK);
    run.tick(FIXED_STEP);
  }
  return { seconds: run.time, metres: run.distance, dead: run.dead };
}

export function measureSurvival({ seeds, limitSeconds = 300 }) {
  const results = SIGMAS.map((sigma) => {
    const runs = dispersedSeeds(seeds).map((seed) => survive(seed, sigma, limitSeconds));
    const times = runs.map((run) => run.seconds);
    const firstStage = runs.filter((run) => run.metres >= TEMPO.stageLength).length / runs.length;
    return { sigma, median: quantile(times, 0.5), p10: quantile(times, 0.1), p90: quantile(times, 0.9), firstStage };
  });
  const bySigma = Object.fromEntries(results.map((result) => [result.sigma, result]));
  return {
    id: "survival",
    metrics: {
      survivalSigma80: bySigma[80].median,
      survivalSigma120: bySigma[120].median,
      survivalSigma160: bySigma[160].median,
      firstStageSigma120: bySigma[120].firstStage,
    },
    markdown: [
      `### Überleben (${seeds} Seeds, höchstens ${limitSeconds} s, Flip in jedem Flug, kein Push)`,
      markdownTable(
        ["σ", "Median s", "p10 s", "p90 s", "Erste Etappe geschafft"],
        results.map((result) => [`${result.sigma} ms`, result.median.toFixed(1), result.p10.toFixed(1), result.p90.toFixed(1), `${Math.round(result.firstStage * 100)} %`]),
      ),
    ].join("\n\n"),
  };
}
