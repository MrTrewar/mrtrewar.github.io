// Q6: rhythm of a perfect run. Usage: node q6-rhythm.mjs [seedCount=300] [seconds=60]
import {
  dispersedSeeds,
  round,
  markdownTable,
  writeOutput,
  formatSummary,
  quantile,
  SPEED_BANDS,
  CAP_BAND,
  bandOf,
  isCapSpeed,
  supportOf,
  mean,
} from "./lib.mjs";
import { runBot, BOTS } from "./bots.mjs";

const seedCount = Number(process.argv[2] || 300);
const seconds = Number(process.argv[3] || 60);
const seeds = dispersedSeeds(seedCount);
const BAND_LABELS = [...SPEED_BANDS.map((band) => band.label), CAP_BAND.label];
const bandsFor = (speed) =>
  isCapSpeed(speed) ? [bandOf(speed), CAP_BAND.label] : [bandOf(speed)];
const emptyBandStats = () =>
  Object.fromEntries(
    BAND_LABELS.map((label) => [
      label,
      {
        air: 0,
        grind: 0,
        roll: 0,
        jumps: 0,
        groundStretches: [],
        pressGaps: [],
        airStretches: [],
      },
    ]),
  );

function measure(botKey, seed) {
  const bot = BOTS[botKey];
  const bands = emptyBandStats();
  const record = {
    longestPressGap: 0,
    longestPressGapMotif: "",
    longestGround: 0,
    longestGrind: 0,
    jumps: 0,
  };
  let lastPressTime = 0,
    groundSince = 0,
    airSince = null,
    grindSince = null;
  runBot({
    seed,
    wild: bot.wild,
    useCatch: bot.useCatch,
    seconds,
    observe: ({ run, events, stateBefore }) => {
      const state =
        run.support === null ? "air" : run.rail !== null ? "grind" : "roll";
      for (const label of bandsFor(run.speed)) bands[label][state]++;
      for (const event of events) {
        if (event.type === "jump") {
          const gap = run.time - lastPressTime,
            ground = run.time - groundSince;
          const source = run.entities.find(
            (entity) => entity.id === stateBefore.support,
          );
          for (const label of bandsFor(run.speed)) {
            bands[label].jumps++;
            bands[label].pressGaps.push(gap);
            bands[label].groundStretches.push(ground);
          }
          if (gap > record.longestPressGap) {
            record.longestPressGap = gap;
            record.longestPressGapMotif = source?.motif || "coyote";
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
      void supportOf;
    },
  });
  return { bands, record };
}

const report = [];
for (const botKey of ["a", "b"]) {
  const results = seeds.map((seed) => measure(botKey, seed));
  const rows = BAND_LABELS.map((label) => {
    const totals = { air: 0, grind: 0, roll: 0, jumps: 0 },
      groundStretches = [],
      pressGaps = [],
      airStretches = [];
    for (const { bands } of results) {
      for (const key of Object.keys(totals)) totals[key] += bands[label][key];
      groundStretches.push(...bands[label].groundStretches);
      pressGaps.push(...bands[label].pressGaps);
      airStretches.push(...bands[label].airStretches);
    }
    const ticks = totals.air + totals.grind + totals.roll;
    const share = (key) => round((100 * totals[key]) / ticks, 1) + " %";
    return [
      label,
      round(ticks / 60 / results.length, 1),
      share("air"),
      share("grind"),
      share("roll"),
      round(totals.jumps / (ticks / 3600), 1),
      formatSummary(pressGaps, 2),
      round(Math.max(...pressGaps), 2),
      formatSummary(groundStretches, 2),
      formatSummary(airStretches, 2),
    ];
  });
  report.push(
    `\n### Q6 rhythm, bot ${BOTS[botKey].label}, first ${seconds} s, ${seedCount} seeds`,
  );
  report.push(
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
      rows,
    ),
  );
  const records = results.map((result) => result.record);
  const motifCounts = {};
  for (const record of records)
    motifCounts[record.longestPressGapMotif] =
      (motifCounts[record.longestPressGapMotif] || 0) + 1;
  report.push(
    `Per run: longest stretch without any input ${formatSummary(
      records.map((record) => record.longestPressGap),
      2,
    )} s (max ${round(Math.max(...records.map((record) => record.longestPressGap)), 2)} s); ` +
      `longest continuous time on one surface ${formatSummary(
        records.map((record) => record.longestGround),
        2,
      )} s; longest grind ${formatSummary(
        records.map((record) => record.longestGrind),
        2,
      )} s; ` +
      `jumps per run ${formatSummary(
        records.map((record) => record.jumps),
        0,
      )}; mean ${round((mean(records.map((record) => record.jumps)) * 60) / seconds, 1)}/min. ` +
      `Surface on which the longest input-free stretch ended: ${Object.entries(
        motifCounts,
      )
        .sort((a, b) => b[1] - a[1])
        .map(([motif, count]) => `${motif} ${count}`)
        .join(", ")}.`,
  );
  void quantile;
}

const text = report.join("\n");
writeOutput("q6-report.md", text);
console.log(text);
