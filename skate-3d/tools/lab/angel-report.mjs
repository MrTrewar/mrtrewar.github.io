// Angel lab (spec 16.5, round 2): how long bots survive the angel section in every world on three
// field sizes, with power-ups (the bot collects them) and without (no drops at all), and how many
// points a minute of flight brings.
// node skate-3d/tools/lab/angel-report.mjs [--seeds 30] [--limit 300] [--worlds 0,1,2]
import { AngelRun } from "../../angel/angel-run.mjs";
import { ANGEL_STEP } from "../../angel/constants.mjs";
import { makeBot } from "./angel-bots.mjs";

const argument = (name, fallback) => {
  const index = process.argv.indexOf(`--${name}`);
  return index > 0 ? process.argv[index + 1] : fallback;
};
const SEEDS = Number(argument("seeds", 30));
const LIMIT = Number(argument("limit", 300));
const WORLDS = argument("worlds", "0,1,2").split(",").map(Number);
const WORLD_NAMES = ["jungle", "neon", "dunes"];
// Field sizes of 1440×900 (column), 844×390 and 390×844 (spec 16.3).
const FIELDS = [
  ["desk", 22.5, 28.125],
  ["land", 19.5, 24.375],
  ["phone", 18.25, 39.5625],
];
const BOTS = [
  ["still", "still", 0, true],
  ["grob 0,25 s", "dodge", 0.25, true],
  ["grob ohne PU", "dodge", 0.25, false],
  ["fein 0,1 s", "dodge", 0.1, true],
  ["fein ohne PU", "dodge", 0.1, false],
];

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
};

function play(seed, world, [, width, height], [, kind, reaction, pickups]) {
  const run = new AngelRun({ seed, world, width, height, pickups });
  const bot = makeBot(kind, reaction, pickups);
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

process.stdout.write(
  `Engel-Labor Runde 2: ${SEEDS} Seeds, Grenze ${LIMIT} s, Median (p10) in s, Punkte je Minute\n`,
);
for (const world of WORLDS) {
  for (const field of FIELDS) {
    const cells = [];
    const causes = {};
    for (const bot of BOTS) {
      const results = Array.from({ length: SEEDS }, (_, index) =>
        play(1000 + index * 7919, world, field, bot),
      );
      if (bot[0] === "grob 0,25 s")
        for (const { cause } of results)
          causes[cause ?? "alive"] = (causes[cause ?? "alive"] || 0) + 1;
      const times = results.map((result) => result.time).sort((a, b) => a - b);
      const perMinute = median(
        results.map((result) => (result.score / result.time) * 60),
      );
      cells.push(
        `${bot[0]} ${median(times).toFixed(1)} (${times[Math.floor(SEEDS / 10)].toFixed(1)}) ${Math.round(perMinute)}/min`,
      );
    }
    process.stdout.write(
      `${WORLD_NAMES[world]} ${field[0]}: ${cells.join(" | ")} | Ursachen grob ${JSON.stringify(causes)}\n`,
    );
  }
}
