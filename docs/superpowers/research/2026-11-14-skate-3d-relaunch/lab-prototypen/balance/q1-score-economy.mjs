// Q1: score economy of the three perfect bots. Usage: node q1-score-economy.mjs [seedCount=300] [seconds=120]
import {
  dispersedSeeds,
  quantile,
  round,
  formatSummary,
  markdownTable,
  writeOutput,
  supportOf,
  mean,
} from "./lib.mjs";
import { runBot, BOTS, poolGroups, emptyPool } from "./bots.mjs";

const seedCount = Number(process.argv[2] || 300);
const seconds = Number(process.argv[3] || 120);
const seeds = dispersedSeeds(seedCount);
const THRESHOLDS = [3000, 10000];
const CHECKPOINTS = [5, 10, 15, 20, 30, 45, 60, 90, 120].filter(
  (time) => time <= seconds,
);
const RATE_WINDOWS = [
  [0, 10],
  [10, 20],
  [20, 30],
  [30, 60],
  [60, 120],
].filter(([, end]) => end <= seconds);
const SPLIT_TIMES = [30, 60].filter((time) => time <= seconds);
const CAP_START_SECONDS = 20;

function measure(botKey, seed) {
  const bot = BOTS[botKey];
  const record = {
    seed,
    reach: {},
    checkpoints: {},
    bankMotifs: {},
    pendingTicks: 0,
    ticks: 0,
    died: null,
    maxPending: 0,
  };
  const { run, ledger } = runBot({
    seed,
    wild: bot.wild,
    useCatch: bot.useCatch,
    seconds,
    observe: ({ run: live, tickIndex, events, ledger: liveLedger }) => {
      const time = (tickIndex + 1) / 60;
      record.ticks++;
      if (live.pending > 0) record.pendingTicks++;
      record.maxPending = Math.max(record.maxPending, live.pending);
      for (const threshold of THRESHOLDS)
        if (record.reach[threshold] === undefined && live.score >= threshold)
          record.reach[threshold] = time;
      for (const event of events) {
        if (event.type !== "bank") continue;
        const motif = supportOf(live)?.motif || "unknown";
        record.bankMotifs[motif] = (record.bankMotifs[motif] || 0) + 1;
      }
      const checkpoint = CHECKPOINTS.find(
        (target) => Math.abs(time - target) < 1e-6,
      );
      if (checkpoint === undefined) return;
      record.checkpoints[checkpoint] = {
        score: live.score,
        distancePoints: live.distance * 2,
        banked: live.points,
        pending: live.pending,
        bankedPool: { ...liveLedger.banked },
        pendingPool: { ...liveLedger.pending },
        lostPool: { ...liveLedger.lost },
        multiplier: live.multiplier,
      };
    },
  });
  record.died = run.dead ? run.time : null;
  record.bankEvents = ledger.bankEvents;
  record.dropEvents = ledger.dropEvents;
  record.meanAwardMultiplier = mean(ledger.awardMultipliers);
  record.stats = { ...run.stats };
  // Consistency: the ledger must reproduce the game's own banked total (bank() floors fractions).
  const ledgerBanked = poolGroups(ledger.banked).actual;
  record.ledgerError = Math.abs(ledgerBanked - run.points);
  return record;
}

const results = Object.fromEntries(
  Object.keys(BOTS).map((botKey) => [
    botKey,
    seeds.map((seed) => measure(botKey, seed)),
  ]),
);
writeOutput("q1-raw.json", results);

const report = [];
const column = (records, pick) =>
  records.map(pick).filter((value) => value !== undefined && value !== null);

report.push(
  '### Q1a time to threshold (s), median (p10-p90); "never" = not reached in ' +
    seconds +
    " s",
);
report.push(
  markdownTable(
    [
      "bot",
      "to 3000",
      "to 10000",
      "never 3000",
      "never 10000",
      "deaths",
      "max ledger error",
    ],
    Object.keys(BOTS).map((botKey) => {
      const records = results[botKey];
      return [
        BOTS[botKey].label,
        ...THRESHOLDS.map((threshold) =>
          formatSummary(
            column(records, (record) => record.reach[threshold]),
            1,
          ),
        ),
        ...THRESHOLDS.map(
          (threshold) =>
            records.filter((record) => record.reach[threshold] === undefined)
              .length,
        ),
        records.filter((record) => record.died !== null).length,
        round(Math.max(...records.map((record) => record.ledgerError)), 1),
      ];
    }),
  ),
);

report.push(
  "\n### Q1b banked score per second by time window, median (p10-p90)",
);
report.push(
  markdownTable(
    ["bot", ...RATE_WINDOWS.map(([start, end]) => `${start}-${end} s`)],
    Object.keys(BOTS).map((botKey) => {
      const records = results[botKey].filter((record) => record.died === null);
      return [
        BOTS[botKey].label,
        ...RATE_WINDOWS.map(([start, end]) =>
          formatSummary(
            records.map(
              (record) =>
                (record.checkpoints[end].score -
                  (start ? record.checkpoints[start].score : 0)) /
                (end - start),
            ),
            0,
          ),
        ),
      ];
    }),
  ),
);

report.push("\n### Q1c cumulative score at checkpoints, median");
report.push(
  markdownTable(
    ["bot", ...CHECKPOINTS.map((time) => `${time} s`)],
    Object.keys(BOTS).map((botKey) => [
      BOTS[botKey].label,
      ...CHECKPOINTS.map((time) =>
        round(
          quantile(
            column(
              results[botKey],
              (record) => record.checkpoints[time]?.score,
            ),
            0.5,
          ),
        ),
      ),
    ]),
  ),
);

for (const time of SPLIT_TIMES) {
  report.push(
    `\n### Q1d score split at ${time} s (median per column; shares are aggregate over all seeds)`,
  );
  report.push(
    markdownTable(
      [
        "bot",
        "score",
        "distance x2",
        "trick",
        "grind",
        "bonus",
        "unbanked pending",
        "distance share",
        "multiplier share of banked trick+grind+bonus",
        "multiplier share incl. pending",
      ],
      Object.keys(BOTS).map((botKey) => {
        const snapshots = column(
          results[botKey],
          (record) => record.checkpoints[time],
        );
        const groups = snapshots.map((snapshot) =>
          poolGroups(snapshot.bankedPool),
        );
        const sumOf = (values) => values.reduce((sum, value) => sum + value, 0);
        const bankedBase = sumOf(groups.map((group) => group.base)),
          bankedActual = sumOf(groups.map((group) => group.actual));
        const grossPools = snapshots.map((snapshot) => {
          const merged = emptyPool();
          for (const pool of [snapshot.bankedPool, snapshot.pendingPool])
            for (const key of Object.keys(pool)) merged[key] += pool[key];
          return poolGroups(merged);
        });
        const grossBase = sumOf(grossPools.map((group) => group.base)),
          grossActual = sumOf(grossPools.map((group) => group.actual));
        const median = (pick) => round(quantile(snapshots.map(pick), 0.5));
        const medianGroup = (key) =>
          round(
            quantile(
              groups.map((group) => group[key]),
              0.5,
            ),
          );
        return [
          BOTS[botKey].label,
          median((snapshot) => snapshot.score),
          median((snapshot) => snapshot.distancePoints),
          medianGroup("trick"),
          medianGroup("grind"),
          medianGroup("bonus"),
          median((snapshot) => snapshot.pending),
          round(
            (100 *
              sumOf(snapshots.map((snapshot) => snapshot.distancePoints))) /
              sumOf(snapshots.map((snapshot) => snapshot.score)),
            1,
          ) + " %",
          round(100 * (1 - bankedBase / bankedActual), 1) + " %",
          round(100 * (1 - grossBase / grossActual), 1) + " %",
        ];
      }),
    ),
  );
}

report.push(
  "\n### Q1e banking behaviour (does the 0.65 s calm-roll rule fire?)",
);
report.push(
  markdownTable(
    [
      "bot",
      "banks/min before cap (0-20 s)",
      `banks/min at cap (20-${seconds} s)`,
      "gap between banks at cap, s: median (p10-p90)",
      "longest gap, s",
      "points per bank at cap: median (p10-p90)",
      "multiplier at bank: median",
      "mean multiplier per award",
      "time with open combo",
      "bank surface motifs",
      "combo drops (ZU KURZ)",
    ],
    Object.keys(BOTS).map((botKey) => {
      const records = results[botKey].filter((record) => record.died === null);
      const early = records.map(
        (record) =>
          (record.bankEvents.filter((event) => event.time < CAP_START_SECONDS)
            .length *
            60) /
          CAP_START_SECONDS,
      );
      const late = records.map(
        (record) =>
          (record.bankEvents.filter((event) => event.time >= CAP_START_SECONDS)
            .length *
            60) /
          (seconds - CAP_START_SECONDS),
      );
      const gaps = [],
        bankPoints = [],
        bankMultipliers = [];
      for (const record of records) {
        const capBanks = record.bankEvents.filter(
          (event) => event.time >= CAP_START_SECONDS,
        );
        for (let index = 1; index < capBanks.length; index++)
          gaps.push(capBanks[index].time - capBanks[index - 1].time);
        for (const event of capBanks) {
          bankPoints.push(event.points);
          bankMultipliers.push(event.multiplier);
        }
      }
      const motifTotals = {};
      for (const record of records)
        for (const [motif, count] of Object.entries(record.bankMotifs))
          motifTotals[motif] = (motifTotals[motif] || 0) + count;
      const motifSum = Object.values(motifTotals).reduce(
        (sum, value) => sum + value,
        0,
      );
      const motifText = Object.entries(motifTotals)
        .sort((a, b) => b[1] - a[1])
        .map(([motif, count]) => `${motif} ${round((100 * count) / motifSum)}%`)
        .join(", ");
      return [
        BOTS[botKey].label,
        round(mean(early), 1),
        round(mean(late), 1),
        formatSummary(gaps, 1),
        round(Math.max(...gaps), 1),
        formatSummary(bankPoints, 0),
        quantile(bankMultipliers, 0.5),
        round(mean(records.map((record) => record.meanAwardMultiplier)), 2),
        round(
          100 *
            mean(records.map((record) => record.pendingTicks / record.ticks)),
          1,
        ) + " %",
        motifText,
        round(mean(records.map((record) => record.dropEvents.length)), 2) +
          "/run",
      ];
    }),
  ),
);

const text = report.join("\n");
writeOutput("q1-report.md", text);
console.log(text);
