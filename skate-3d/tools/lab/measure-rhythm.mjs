// Q6: rhythm of a perfect run (air, grind and roll shares, input gaps, longest grind).
import { CAP_BAND, SPEED_BANDS, bandOf, isCapSpeed } from "./course.mjs";
import { runBot, BOTS } from "./bots.mjs";
import {
  countBy,
  dispersedSeeds,
  formatSummary,
  markdownTable,
  mean,
  quantile,
  round,
} from "./stats.mjs";

const BAND_LABELS = [...SPEED_BANDS.map((band) => band.label), CAP_BAND.label];
const bandsFor = (speed) =>
  isCapSpeed(speed) ? [bandOf(speed), CAP_BAND.label] : [bandOf(speed)];
const emptyBand = () => ({
  air: 0,
  grind: 0,
  roll: 0,
  jumps: 0,
  groundStretches: [],
  pressGaps: [],
  airStretches: [],
});

function measureRun(botKey, seed, seconds) {
  const bot = BOTS[botKey];
  const bands = Object.fromEntries(
    BAND_LABELS.map((label) => [label, emptyBand()]),
  );
  const totals = { air: 0, grind: 0, roll: 0 };
  const record = {
    longestPressGap: 0,
    longestPressGapMotif: "",
    longestGround: 0,
    longestGrind: 0,
    jumps: 0,
  };
  let lastPressTime = 0;
  let groundSince = 0;
  let airSince = null;
  let grindSince = null;
  runBot({
    seed,
    wild: bot.wild,
    useCatch: bot.useCatch,
    seconds,
    observe: ({ run, events, stateBefore }) => {
      const state =
        run.support === null ? "air" : run.rail !== null ? "grind" : "roll";
      totals[state]++;
      for (const label of bandsFor(run.speed)) bands[label][state]++;
      for (const event of events) {
        if (event.type === "jump") {
          const gap = run.time - lastPressTime;
          const ground = run.time - groundSince;
          for (const label of bandsFor(run.speed)) {
            bands[label].jumps++;
            bands[label].pressGaps.push(gap);
            bands[label].groundStretches.push(ground);
          }
          if (gap > record.longestPressGap) {
            record.longestPressGap = gap;
            record.longestPressGapMotif =
              run.entities.find((entity) => entity.id === stateBefore.support)
                ?.motif || "coyote";
          }
          record.longestGround = Math.max(record.longestGround, ground);
          lastPressTime = run.time;
          airSince = run.time;
          record.jumps++;
        }
        if (event.type === "landed-trick") {
          groundSince = run.time;
          if (airSince !== null)
            for (const label of bandsFor(run.speed))
              bands[label].airStretches.push(run.time - airSince);
        }
      }
      if (run.rail !== null && grindSince === null) grindSince = run.time;
      if (run.rail === null && grindSince !== null) {
        record.longestGrind = Math.max(
          record.longestGrind,
          run.time - grindSince,
        );
        grindSince = null;
      }
    },
  });
  return { bands, totals, record };
}

function bandRow(label, results) {
  const sum = { air: 0, grind: 0, roll: 0, jumps: 0 };
  const lists = { groundStretches: [], pressGaps: [], airStretches: [] };
  for (const { bands } of results) {
    for (const key of Object.keys(sum)) sum[key] += bands[label][key];
    for (const key of Object.keys(lists)) lists[key].push(...bands[label][key]);
  }
  const ticks = sum.air + sum.grind + sum.roll;
  const share = (key) => `${round((100 * sum[key]) / ticks, 1)} %`;
  return [
    label,
    round(ticks / 60 / results.length, 1),
    share("air"),
    share("grind"),
    share("roll"),
    round(sum.jumps / (ticks / 3600), 1),
    formatSummary(lists.pressGaps, 2),
    round(Math.max(...lists.pressGaps), 2),
    formatSummary(lists.groundStretches, 2),
    formatSummary(lists.airStretches, 2),
  ];
}

function perRunLine(records, seconds) {
  const pick = (key) => records.map((record) => record[key]);
  const motifs = countBy(records, (record) => record.longestPressGapMotif);
  return (
    `Per run: longest stretch without any input ${formatSummary(pick("longestPressGap"), 2)} s (max ${round(Math.max(...pick("longestPressGap")), 2)} s); ` +
    `longest continuous time on one surface ${formatSummary(pick("longestGround"), 2)} s; longest grind ${formatSummary(pick("longestGrind"), 2)} s; ` +
    `jumps per run ${formatSummary(pick("jumps"), 0)}; mean ${round((mean(pick("jumps")) * 60) / seconds, 1)}/min. ` +
    `Surface on which the longest input-free stretch ended: ${Object.entries(
      motifs,
    )
      .sort((a, b) => b[1] - a[1])
      .map(([motif, count]) => `${motif} ${count}`)
      .join(", ")}.`
  );
}

export function measureRhythm({ seeds = 300, seconds = 60 } = {}) {
  const seedList = dispersedSeeds(seeds);
  const sections = [];
  const metrics = {};
  for (const botKey of ["a", "b"]) {
    const results = seedList.map((seed) => measureRun(botKey, seed, seconds));
    const records = results.map((result) => result.record);
    sections.push(
      `\n### Q6 rhythm, bot ${BOTS[botKey].label}, first ${seconds} s, ${seeds} seeds`,
      markdownTable(
        [
          "speed band",
          "s per run in band",
          "airborne",
          "grinding",
          "rolling",
          "jumps/min",
          "gap between jump presses s: median (p10-p90)",
          "max gap s",
          "surface time before jumping s: median (p10-p90)",
          "airtime s",
        ],
        BAND_LABELS.map((label) => bandRow(label, results)),
      ),
      perRunLine(records, seconds),
    );
    if (botKey !== "a") continue;
    const air = results.reduce((sum, result) => sum + result.totals.air, 0);
    const all = results.reduce(
      (sum, result) =>
        sum + result.totals.air + result.totals.grind + result.totals.roll,
      0,
    );
    metrics.airtimeShare = air / all;
    metrics.longestGrindS = quantile(
      records.map((record) => record.longestGrind),
      0.5,
    );
  }
  return { id: "rhythm", markdown: sections.join("\n").trim(), metrics };
}
