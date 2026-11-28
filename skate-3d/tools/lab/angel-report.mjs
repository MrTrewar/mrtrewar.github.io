// Angel lab (spec 16.5; phase 6 round 2): how long bots survive the angel section in every world
// on three field sizes, with power-ups (the bot collects them) and without (nothing drops, as if
// it avoided every one), how many points a minute of flight brings and how often power-ups come.
// node skate-3d/tools/lab/angel-report.mjs [--seeds 30] [--limit 300] [--worlds 0,1,2] [--md]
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
const MARKDOWN = process.argv.includes("--md");
const WORLD_NAMES = ["Dschungel", "Neon", "Dünen"];
// Field sizes of 1440×900 (column), 844×390 and 390×844 (spec 16.3).
const FIELDS = [
  ["1440×900", 22.5, 28.125],
  ["844×390", 19.5, 24.375],
  ["390×844", 18.25, 39.5625],
];
// Goals (user, 2026-11-23, kept on 2026-11-28): median seconds with power-ups.
const BOTS = [
  { name: "still", kind: "still", reaction: 0, pickups: true, goal: [0, 10] },
  {
    name: "grob mit",
    kind: "dodge",
    reaction: 0.25,
    pickups: true,
    goal: [30, 50],
  },
  { name: "grob ohne", kind: "dodge", reaction: 0.25, pickups: false },
  {
    name: "fein mit",
    kind: "dodge",
    reaction: 0.1,
    pickups: true,
    goal: [50, 90],
  },
  { name: "fein ohne", kind: "dodge", reaction: 0.1, pickups: false },
];

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
};

function play(seed, world, [, width, height], bot) {
  const drops = [];
  const run = new AngelRun({
    seed,
    world,
    width,
    height,
    pickups: bot.pickups,
    onEvent: (event) => {
      if (event.type === "drop") drops.push(run.time);
    },
  });
  const pilot = makeBot(bot.kind, bot.reaction, bot.pickups);
  while (!run.over && run.time < LIMIT) {
    const [x, y] = pilot(run, ANGEL_STEP);
    run.setAxis(x, y);
    run.tick();
  }
  return { time: run.time, score: run.score, cause: run.cause, drops };
}

function measure(world, field, bot) {
  const results = Array.from({ length: SEEDS }, (_, index) =>
    play(1000 + index * 7919, world, field, bot),
  );
  const times = results.map((result) => result.time).sort((a, b) => a - b);
  const gaps = results.flatMap(({ drops }) =>
    drops.slice(1).map((time, index) => time - drops[index]),
  );
  const causes = {};
  for (const { cause } of results)
    causes[cause ?? "lebt"] = (causes[cause ?? "lebt"] || 0) + 1;
  return {
    median: median(times),
    p10: times[Math.floor(SEEDS / 10)],
    perMinute: median(results.map(({ score, time }) => (score / time) * 60)),
    firstDrop: Math.max(...results.map(({ drops }) => drops[0] ?? 0)),
    gap: gaps.length
      ? gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length
      : 0,
    causes,
  };
}

const comma = (value, digits = 1) => value.toFixed(digits).replace(".", ",");
const cell = (bot, result) => {
  const inGoal =
    !bot.goal || (result.median >= bot.goal[0] && result.median <= bot.goal[1]);
  return `${comma(result.median)} (${comma(result.p10)})${inGoal ? "" : " ✗"}`;
};

const lines = [
  `Engel-Labor Phase 6 Runde 2: ${SEEDS} Seeds, Grenze ${LIMIT} s. Median (p10) der Überlebenszeit in s; ✗ = Ziel verfehlt (still < 10, grob mit 30–50, fein mit 50–90).`,
  "",
  `| Welt | Größe | ${BOTS.map((bot) => bot.name).join(" | ")} | Punkte/min grob · fein | Abstand Power-ups (s) | erstes spätestens (s) |`,
  `| --- | --- | ${BOTS.map(() => "---").join(" | ")} | --- | --- | --- |`,
];
const causeLines = [];
for (const world of WORLDS)
  for (const field of FIELDS) {
    const results = BOTS.map((bot) => measure(world, field, bot));
    const [, coarse, , fine] = results;
    lines.push(
      `| ${WORLD_NAMES[world]} | ${field[0]} | ${BOTS.map((bot, index) => cell(bot, results[index])).join(" | ")} | ${Math.round(coarse.perMinute)} · ${Math.round(fine.perMinute)} | ${comma(fine.gap)} | ${comma(Math.max(coarse.firstDrop, fine.firstDrop))} |`,
    );
    causeLines.push(
      `${WORLD_NAMES[world]} ${field[0]}: Ursachen grob mit ${JSON.stringify(coarse.causes)}`,
    );
  }
const text = [...lines, "", ...causeLines, ""].join("\n");
process.stdout.write(
  MARKDOWN ? text : text.replaceAll(" | ", "  ").replaceAll("| ", ""),
);
