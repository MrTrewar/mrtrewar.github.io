// Q5: how often a random trick ends as ZU KURZ only because the jump was too short.
import {
  Run,
  FIXED_STEP,
  ALL_TRICKS,
  PRO_TRICKS,
  TRICKS,
  airtimeTicks,
  nearEdge,
  supportOf,
  upperRailOf,
} from "./course.mjs";
import { runBot, BOTS } from "./bots.mjs";
import {
  dispersedSeeds,
  markdownTable,
  mean,
  percent,
  quantile,
  round,
} from "./stats.mjs";

const trickById = new Map(ALL_TRICKS.map((trick) => [trick.id, trick]));
const levelOf = (surface) => (surface?.optional ? "upper" : "lower");
const JUMP_KINDS = [
  ["lower", "lower"],
  ["lower", "upper"],
  ["upper", "lower"],
  ["upper", "upper"],
];
const GROUPS = [
  ["a", false],
  ["b", false],
  ["c", false],
  ["a", true],
  ["b", true],
];

// land(): complete = jumpTime + FIXED_STEP >= duration, with jumpTime summed tick by tick.
function minimumTicksFor(duration) {
  let jumpTime = 0;
  for (let ticks = 1; ticks < 200; ticks++) {
    jumpTime += FIXED_STEP;
    if (jumpTime + FIXED_STEP >= duration) return ticks;
  }
  return null;
}
export const PRO_MINIMUM_TICKS = minimumTicksFor(PRO_TRICKS[0].duration);
const LONGEST_NORMAL_TICKS = minimumTicksFor(
  Math.max(...TRICKS.map((trick) => trick.duration)),
);

function measureRun(botKey, seed, risky, seconds) {
  const bot = BOTS[botKey];
  const landings = [];
  let takeoff = null;
  const { run, ledger } = runBot({
    seed,
    wild: bot.wild,
    useCatch: bot.useCatch,
    risky,
    seconds,
    observe: ({ run: live, events, stateBefore }) => {
      for (const event of events) {
        if (event.type === "jump") {
          const source = live.entities.find(
            (entity) => entity.id === stateBefore.support,
          );
          takeoff = { level: levelOf(source), y: stateBefore.y };
        }
        if (event.type !== "landed-trick" || !event.trick || !takeoff) continue;
        const surface = supportOf(live);
        landings.push({
          from: takeoff.level,
          to: levelOf(surface),
          pro: Boolean(trickById.get(event.trick).risky),
          short: event.quality === "ZU KURZ",
          ticks: Math.round(live.jumpTime * 60),
        });
        takeoff = null;
      }
    },
  });
  const comboDrops = ledger.dropEvents.filter((event) => !event.dead);
  return {
    landings,
    drops: ledger.dropEvents.length,
    score: run.score,
    dead: run.dead,
    lostPoints: comboDrops.reduce((sum, event) => sum + event.points, 0),
  };
}

// Course-only view, independent of any bot: height differences on the way to upper rails.
function courseTransitions(seed, untilDistance) {
  const course = new Run(seed);
  course.distance = untilDistance;
  course.generate();
  const required = course.entities
    .filter((entity) => !entity.optional)
    .sort((a, b) => a.at - b.at);
  const transitions = [];
  for (let index = 1; index < required.length; index++) {
    const upper = upperRailOf(course.entities, required[index]);
    if (!upper) continue;
    transitions.push({
      kind: "lower->upper",
      heightDifference: upper.y - required[index - 1].y,
      at: nearEdge(upper),
    });
    const previousUpper = upperRailOf(course.entities, required[index - 1]);
    if (previousUpper)
      transitions.push({
        kind: "upper->upper",
        heightDifference: upper.y - previousUpper.y,
        at: nearEdge(upper),
      });
  }
  return transitions;
}

function kindRows(label, landings) {
  return JUMP_KINDS.flatMap(([from, to]) => {
    const subset = landings.filter(
      (landing) => landing.from === from && landing.to === to,
    );
    if (!subset.length) return [];
    const pro = subset.filter((landing) => landing.pro);
    const normal = subset.filter((landing) => !landing.pro);
    const shortOf = (items) => items.filter((landing) => landing.short).length;
    const ticks = subset.map((landing) => landing.ticks);
    return [
      [
        label,
        `${from}->${to}`,
        subset.length,
        percent(shortOf(subset), subset.length),
        percent(shortOf(pro), pro.length),
        percent(shortOf(normal), normal.length),
        Math.min(...ticks),
        round(quantile(ticks, 0.5)),
        percent(
          ticks.filter((tick) => tick < PRO_MINIMUM_TICKS).length,
          subset.length,
        ),
      ],
    ];
  });
}

function courseRows(seedList) {
  const transitions = seedList.flatMap((seed) => courseTransitions(seed, 2000));
  return ["lower->upper", "upper->upper"].map((kind) => {
    const heights = transitions
      .filter((transition) => transition.kind === kind)
      .map((transition) => transition.heightDifference);
    const impossible = heights.filter(
      (height) => airtimeTicks(height) < PRO_MINIMUM_TICKS,
    ).length;
    return [
      kind,
      heights.length,
      round(quantile(heights, 0.1), 3),
      round(quantile(heights, 0.5), 3),
      round(quantile(heights, 0.9), 3),
      percent(impossible, heights.length),
    ];
  });
}

function proThresholdHeight() {
  for (let height = 3.2; height <= 3.7; height += 0.0005)
    if (airtimeTicks(height) < PRO_MINIMUM_TICKS) return height;
  return NaN;
}

export function measureTricks({ seeds = 300, seconds = 120 } = {}) {
  const seedList = dispersedSeeds(seeds);
  const rows = [];
  const summaryRows = [];
  let proAbortShare = NaN;
  for (const [botKey, risky] of GROUPS) {
    const records = seedList.map((seed) =>
      measureRun(botKey, seed, risky, seconds),
    );
    const landings = records.flatMap((record) => record.landings);
    const label = `${botKey}${risky ? " + always PRO" : " (random trick)"}`;
    rows.push(...kindRows(label, landings));
    if (botKey === "b" && !risky) {
      const proUp = landings.filter(
        (landing) =>
          landing.from === "lower" && landing.to === "upper" && landing.pro,
      );
      proAbortShare =
        proUp.filter((landing) => landing.short).length / proUp.length;
    }
    const shortCount = landings.filter((landing) => landing.short).length;
    summaryRows.push([
      label,
      landings.length,
      percent(shortCount, landings.length, 2),
      round(shortCount / records.length, 2),
      round(mean(records.map((record) => record.drops)), 2),
      round(mean(records.map((record) => record.lostPoints))),
      round(
        quantile(
          records.map((record) => record.lostPoints),
          0.9,
        ),
      ),
      round(
        quantile(
          records.map((record) => record.score),
          0.5,
        ),
      ),
      records.filter((record) => record.dead).length,
    ]);
  }
  const markdown = [
    `PRO needs >= ${PRO_MINIMUM_TICKS} airborne ticks (${round((PRO_MINIMUM_TICKS * 1000) / 60)} ms); the longest normal trick needs >= ${LONGEST_NORMAL_TICKS} ticks. Flat jump = ${airtimeTicks(0)} ticks; +3.4 m = ${airtimeTicks(3.4)} ticks.`,
    `A PRO trick can no longer complete once the landing surface is more than ${round(proThresholdHeight(), 3)} m above the take-off height.`,
    "\n### Q5a ZU KURZ by jump type (source level -> landing level)",
    markdownTable(
      [
        "bot",
        "jump",
        "landings",
        "ZU KURZ all",
        "ZU KURZ if PRO drawn",
        "ZU KURZ if normal drawn",
        "min airtime ticks",
        "median airtime ticks",
        `jumps where PRO cannot complete (<${PRO_MINIMUM_TICKS} ticks)`,
      ],
      rows,
    ),
    `\n### Q5b per run of ${seconds} s (${seeds} seeds)`,
    markdownTable(
      [
        "bot",
        "trick landings",
        "ZU KURZ share",
        "ZU KURZ landings per run (mean)",
        "combo drops per run (mean)",
        "points lost per run (mean)",
        "p90 lost",
        "median final score",
        "deaths",
      ],
      summaryRows,
    ),
    "\n### Q5c course geometry only (first 2000 m of every seed): can a PRO trick complete on the way to an upper rail?",
    markdownTable(
      [
        "transition",
        "count",
        "height diff p10",
        "median",
        "p90",
        "PRO can never complete",
      ],
      courseRows(seedList),
    ),
  ].join("\n");
  return {
    id: "tricks",
    markdown,
    metrics: { unprovokedTrickAbortShare: proAbortShare },
  };
}
