// Survival of lab bots (section 11, since gate C): every bot aims at the middle of the exact press
// window with a Gaussian timing error (σ in ms).
//   rider:   reads the markings (push gap, stones, brake target), pushes and brakes, taps a flip
//            in every flight
//   notrick: the same without tricks (does it get slower?)
//   jumper:  only jumps, no push, no brake, no tricks
import { TEMPO } from "../../sim/constants.mjs";
import { FIXED_STEP, Run } from "./run-copy.mjs";
import { TakeoffPlanner } from "./plan.mjs";
import { dispersedSeeds, gaussianSource, markdownTable, quantile } from "./stats.mjs";

export const SIGMAS = Object.freeze([80, 120, 160]);
const FLIP_TICK = 3;
const BOTS = Object.freeze({
  rider: { tempo: true, tricks: true },
  notrick: { tempo: true, tricks: false },
  jumper: { tempo: false, tricks: false },
});

export function survive(seed, sigmaMs, limitSeconds, botName = "rider") {
  const bot = BOTS[botName];
  const run = new Run(seed);
  const noise = gaussianSource(seed ^ (sigmaMs * 7919));
  const planner = new TakeoffPlanner({ tempo: bot.tempo });
  const shift = () => (noise() * sigmaMs) / 1000;
  let airTicks = 0;
  while (!run.dead && run.time < limitSeconds) {
    const { axis, press } = planner.next(run, shift);
    run.setAction("push", axis > 0);
    run.setAction("brake", axis < 0);
    run.setAction("jump", press);
    airTicks = run.support === null ? airTicks + 1 : 0;
    run.setAction("flip", bot.tricks && run.didJump && airTicks === FLIP_TICK);
    run.tick(FIXED_STEP);
  }
  return { seconds: run.time, metres: run.distance, dead: run.dead, tempo: run.distance / run.time };
}

function summary(runs) {
  const times = runs.map((run) => run.seconds);
  return {
    median: quantile(times, 0.5),
    p10: quantile(times, 0.1),
    p90: quantile(times, 0.9),
    firstStage: runs.filter((run) => run.metres >= TEMPO.stageLength).length / runs.length,
    tempo: quantile(runs.map((run) => run.tempo), 0.5),
  };
}

export function measureSurvival({ seeds, limitSeconds = 300 }) {
  const seedList = dispersedSeeds(seeds);
  const rows = [
    ...SIGMAS.map((sigma) => ({ bot: "rider", sigma })),
    { bot: "notrick", sigma: 80 },
    { bot: "jumper", sigma: 80 },
  ].map((row) => ({
    ...row,
    ...summary(seedList.map((seed) => survive(seed, row.sigma, limitSeconds, row.bot))),
  }));
  const find = (bot, sigma) => rows.find((row) => row.bot === bot && row.sigma === sigma);
  return {
    id: "survival",
    metrics: {
      survivalSigma80: find("rider", 80).median,
      survivalSigma120: find("rider", 120).median,
      survivalSigma160: find("rider", 160).median,
      firstStageSigma120: find("rider", 120).firstStage,
      survivalJumpOnly: find("jumper", 80).median,
      tempoWithoutTricks: find("notrick", 80).tempo / find("rider", 80).tempo,
    },
    markdown: [
      `### Überleben (${seeds} Seeds, höchstens ${limitSeconds} s)`,
      "rider: liest die Markierungen, pusht und bremst, tippt in jedem Flug einen Flip. notrick: ebenso, ohne Tricks. jumper: nur springen.",
      markdownTable(
        ["Bot", "σ", "Median s", "p10 s", "p90 s", "Erste Etappe geschafft", "Tempo Median m/s"],
        rows.map((row) => [
          row.bot,
          `${row.sigma} ms`,
          row.median.toFixed(1),
          row.p10.toFixed(1),
          row.p90.toFixed(1),
          `${Math.round(row.firstStage * 100)} %`,
          row.tempo.toFixed(2),
        ]),
      ),
    ].join("\n\n"),
  };
}
