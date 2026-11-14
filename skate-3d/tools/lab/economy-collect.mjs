// Q1 data collection: score economy of the three perfect bots.
import { supportOf } from "./course.mjs";
import { runBot, BOTS } from "./bots.mjs";
import { poolGroups } from "./ledger.mjs";
import { dispersedSeeds, mean } from "./stats.mjs";

export const THRESHOLDS = Object.freeze([3000, 10000]);
const ALL_CHECKPOINTS = [5, 10, 15, 20, 30, 45, 60, 90, 120];
const ALL_RATE_WINDOWS = [
  [0, 10],
  [10, 20],
  [20, 30],
  [30, 60],
  [60, 120],
];

export const checkpointsFor = (seconds) =>
  ALL_CHECKPOINTS.filter((time) => time <= seconds);
export const rateWindowsFor = (seconds) =>
  ALL_RATE_WINDOWS.filter(([, end]) => end <= seconds);
export const splitTimesFor = (seconds) =>
  [30, 60].filter((time) => time <= seconds);

function measureRun(botKey, seed, seconds) {
  const bot = BOTS[botKey];
  const checkpoints = checkpointsFor(seconds);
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
      for (const threshold of THRESHOLDS) {
        if (record.reach[threshold] === undefined && live.score >= threshold)
          record.reach[threshold] = time;
      }
      for (const event of events) {
        if (event.type !== "bank") continue;
        const motif = supportOf(live)?.motif || "unknown";
        record.bankMotifs[motif] = (record.bankMotifs[motif] || 0) + 1;
      }
      const checkpoint = checkpoints.find(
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
  record.ledgerError = Math.abs(poolGroups(ledger.banked).actual - run.points);
  return record;
}

export function collectEconomy({ seeds, seconds }) {
  const seedList = dispersedSeeds(seeds);
  return Object.fromEntries(
    Object.keys(BOTS).map((botKey) => [
      botKey,
      seedList.map((seed) => measureRun(botKey, seed, seconds)),
    ]),
  );
}
