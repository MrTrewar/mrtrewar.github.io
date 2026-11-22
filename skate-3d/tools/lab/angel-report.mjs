// Angel lab (spec 16.5): how long bots survive the angel section on three field sizes.
// node skate-3d/tools/lab/angel-report.mjs [--seeds 60] [--limit 300]
import { AngelRun } from "../../angel/angel-run.mjs";
import { ANGEL_STEP } from "../../angel/constants.mjs";
import { makeBot } from "./angel-bots.mjs";

const argument = (name, fallback) => {
  const index = process.argv.indexOf(`--${name}`);
  return index > 0 ? Number(process.argv[index + 1]) : fallback;
};
const SEEDS = argument("seeds", 60);
const LIMIT = argument("limit", 300);
// Field sizes of 1440×900 (column), 844×390 and 390×844 (spec 16.3).
const FIELDS = [
  ["desk", 22.5, 28.125],
  ["land", 19.5, 24.375],
  ["phone", 18.25, 39.5625],
];
const BOTS = [
  ["still", "still", 0],
  ["dodge 0.25 s", "dodge", 0.25],
  ["dodge 0.1 s", "dodge", 0.1],
];

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
};

function play(seed, [, width, height], [, kind, reaction]) {
  const run = new AngelRun({ seed, width, height });
  const bot = makeBot(kind, reaction);
  while (!run.over && run.time < LIMIT) {
    const [x, y] = bot(run, ANGEL_STEP);
    run.setAxis(x, y);
    run.tick();
  }
  return {
    time: run.time,
    score: run.score,
    kills: run.kills,
    cause: run.cause,
  };
}

const rows = [];
for (const field of FIELDS) {
  for (const bot of BOTS) {
    const results = Array.from({ length: SEEDS }, (_, index) =>
      play(1000 + index * 7919, field, bot),
    );
    const causes = {};
    for (const { cause } of results)
      causes[cause ?? "alive"] = (causes[cause ?? "alive"] || 0) + 1;
    rows.push({
      field: field[0],
      bot: bot[0],
      medianSeconds:
        Math.round(median(results.map((result) => result.time)) * 10) / 10,
      p10Seconds:
        Math.round(
          [...results].sort((a, b) => a.time - b.time)[Math.floor(SEEDS / 10)]
            .time * 10,
        ) / 10,
      medianScore: median(results.map((result) => result.score)),
      medianKills: median(results.map((result) => result.kills)),
      causes: JSON.stringify(causes),
    });
  }
}
process.stdout.write(`Angel-Labor: ${SEEDS} Seeds, Grenze ${LIMIT} s\n`);
for (const row of rows) process.stdout.write(`${JSON.stringify(row)}\n`);
