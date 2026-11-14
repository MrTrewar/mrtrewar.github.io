// Q1 tables: thresholds, score rate, checkpoints, score split and banking behaviour.
import { BOTS } from "./bots.mjs";
import {
  THRESHOLDS,
  checkpointsFor,
  collectEconomy,
  rateWindowsFor,
  splitTimesFor,
} from "./economy-collect.mjs";
import { mergePools, poolGroups } from "./ledger.mjs";
import {
  formatSummary,
  markdownTable,
  mean,
  quantile,
  round,
  shareList,
} from "./stats.mjs";

const CAP_START_SECONDS = 20;
const botKeys = Object.keys(BOTS);
const column = (records, pick) =>
  records.map(pick).filter((value) => value !== undefined && value !== null);
const sumOf = (values) => values.reduce((sum, value) => sum + value, 0);
const survivors = (records) => records.filter((record) => record.died === null);

function thresholdTable(results, seconds) {
  return [
    `### Q1a time to threshold (s), median (p10-p90); "never" = not reached in ${seconds} s`,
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
      botKeys.map((botKey) => {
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
  ];
}

function rateTable(results, seconds) {
  const windows = rateWindowsFor(seconds);
  return [
    "\n### Q1b banked score per second by time window, median (p10-p90)",
    markdownTable(
      ["bot", ...windows.map(([start, end]) => `${start}-${end} s`)],
      botKeys.map((botKey) => [
        BOTS[botKey].label,
        ...windows.map(([start, end]) =>
          formatSummary(
            survivors(results[botKey]).map(
              (record) =>
                (record.checkpoints[end].score -
                  (start ? record.checkpoints[start].score : 0)) /
                (end - start),
            ),
            0,
          ),
        ),
      ]),
    ),
  ];
}

function checkpointTable(results, seconds) {
  const checkpoints = checkpointsFor(seconds);
  return [
    "\n### Q1c cumulative score at checkpoints, median",
    markdownTable(
      ["bot", ...checkpoints.map((time) => `${time} s`)],
      botKeys.map((botKey) => [
        BOTS[botKey].label,
        ...checkpoints.map((time) =>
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
  ];
}

function splitRow(botKey, snapshots) {
  const groups = snapshots.map((snapshot) => poolGroups(snapshot.bankedPool));
  const gross = snapshots.map((snapshot) =>
    poolGroups(mergePools(snapshot.bankedPool, snapshot.pendingPool)),
  );
  const median = (pick) => round(quantile(snapshots.map(pick), 0.5));
  const medianGroup = (key) =>
    round(
      quantile(
        groups.map((group) => group[key]),
        0.5,
      ),
    );
  const multiplierShare = (pools) =>
    `${round(100 * (1 - sumOf(pools.map((group) => group.base)) / sumOf(pools.map((group) => group.actual))), 1)} %`;
  return [
    BOTS[botKey].label,
    median((snapshot) => snapshot.score),
    median((snapshot) => snapshot.distancePoints),
    medianGroup("trick"),
    medianGroup("grind"),
    medianGroup("bonus"),
    median((snapshot) => snapshot.pending),
    `${round((100 * sumOf(snapshots.map((snapshot) => snapshot.distancePoints))) / sumOf(snapshots.map((snapshot) => snapshot.score)), 1)} %`,
    multiplierShare(groups),
    multiplierShare(gross),
  ];
}

function splitTables(results, seconds) {
  return splitTimesFor(seconds).flatMap((time) => [
    `\n### Q1d score split at ${time} s (median per column; shares are aggregate over all seeds)`,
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
      botKeys.map((botKey) =>
        splitRow(
          botKey,
          column(results[botKey], (record) => record.checkpoints[time]),
        ),
      ),
    ),
  ]);
}

function bankingRow(botKey, records, seconds) {
  const perMinute = (events, span) => (events.length * 60) / span;
  const capBanks = records.map((record) =>
    record.bankEvents.filter((event) => event.time >= CAP_START_SECONDS),
  );
  const gaps = capBanks.flatMap((banks) =>
    banks.slice(1).map((event, index) => event.time - banks[index].time),
  );
  const motifs = {};
  for (const record of records)
    for (const [motif, count] of Object.entries(record.bankMotifs))
      motifs[motif] = (motifs[motif] || 0) + count;
  return [
    BOTS[botKey].label,
    round(
      mean(
        records.map((record) =>
          perMinute(
            record.bankEvents.filter((event) => event.time < CAP_START_SECONDS),
            CAP_START_SECONDS,
          ),
        ),
      ),
      1,
    ),
    round(
      mean(
        capBanks.map((banks) => perMinute(banks, seconds - CAP_START_SECONDS)),
      ),
      1,
    ),
    formatSummary(gaps, 1),
    round(Math.max(...gaps), 1),
    formatSummary(
      capBanks.flat().map((event) => event.points),
      0,
    ),
    quantile(
      capBanks.flat().map((event) => event.multiplier),
      0.5,
    ),
    round(mean(records.map((record) => record.meanAwardMultiplier)), 2),
    `${round(100 * mean(records.map((record) => record.pendingTicks / record.ticks)), 1)} %`,
    shareList(motifs),
    `${round(mean(records.map((record) => record.dropEvents.length)), 2)}/run`,
  ];
}

function bankingTable(results, seconds) {
  return [
    "\n### Q1e banking behaviour (does the 0.65 s calm-roll rule fire?)",
    markdownTable(
      [
        "bot",
        `banks/min before cap (0-${CAP_START_SECONDS} s)`,
        `banks/min at cap (${CAP_START_SECONDS}-${seconds} s)`,
        "gap between banks at cap, s: median (p10-p90)",
        "longest gap, s",
        "points per bank at cap: median (p10-p90)",
        "multiplier at bank: median",
        "mean multiplier per award",
        "time with open combo",
        "bank surface motifs",
        "combo drops (ZU KURZ)",
      ],
      botKeys.map((botKey) =>
        bankingRow(botKey, survivors(results[botKey]), seconds),
      ),
    ),
  ];
}

export function measureEconomy({ seeds = 300, seconds = 120 } = {}) {
  const results = collectEconomy({ seeds, seconds });
  const markdown = [
    ...thresholdTable(results, seconds),
    ...rateTable(results, seconds),
    ...checkpointTable(results, seconds),
    ...splitTables(results, seconds),
    ...bankingTable(results, seconds),
  ].join("\n");
  const reach = (botKey, threshold) =>
    quantile(
      column(results[botKey], (record) => record.reach[threshold]),
      0.5,
    );
  return {
    id: "economy",
    markdown,
    metrics: { cityAfterS: reach("a", 3000), egyptAfterS: reach("a", 10000) },
  };
}
