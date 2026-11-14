// Q5: how often a random trick ends as ZU KURZ only because the jump was too short. Usage: node q5-trick-luck.mjs [seedCount=300] [seconds=120]
import {
  Run,
  PHYSICS,
  FIXED_STEP,
  ALL_TRICKS,
  PRO_TRICKS,
  TRICKS,
  dispersedSeeds,
  round,
  markdownTable,
  writeOutput,
  supportOf,
  mean,
  quantile,
  nearEdge,
} from "./lib.mjs";
import { runBot, BOTS } from "./bots.mjs";

const seedCount = Number(process.argv[2] || 300);
const seconds = Number(process.argv[3] || 120);
const seeds = dispersedSeeds(seedCount);
const trickById = new Map(ALL_TRICKS.map((trick) => [trick.id, trick]));
const levelOf = (surface) => (surface?.optional ? "upper" : "lower");

// Exact replica of the vertical integration in Run.tick: ticks from take-off to touchdown for a height difference.
export function airtimeTicks(heightDifference) {
  let velocity = PHYSICS.jumpVelocity,
    height = 0;
  for (let tickIndex = 1; tickIndex < 400; tickIndex++) {
    const previousHeight = height;
    velocity -= PHYSICS.gravity * FIXED_STEP;
    height += velocity * FIXED_STEP;
    if (
      velocity <= 0 &&
      previousHeight >= heightDifference - 0.001 &&
      height <= heightDifference
    )
      return tickIndex;
  }
  return null;
}
// land(): complete = jumpTime + FIXED_STEP >= duration, with jumpTime = ticks * FIXED_STEP.
const completes = (ticks, duration) => {
  let jumpTime = 0;
  for (let index = 0; index < ticks; index++) jumpTime += FIXED_STEP;
  return jumpTime + FIXED_STEP >= duration;
};
const minimumTicksFor = (duration) => {
  for (let ticks = 1; ticks < 200; ticks++)
    if (completes(ticks, duration)) return ticks;
  return null;
};
const PRO_MINIMUM_TICKS = minimumTicksFor(PRO_TRICKS[0].duration);
const LONGEST_NORMAL_TICKS = minimumTicksFor(
  Math.max(...TRICKS.map((trick) => trick.duration)),
);

function measure(botKey, seed, risky) {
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
          takeoff = {
            level: levelOf(source),
            y: stateBefore.y,
            coyote: stateBefore.support === null,
          };
        }
        if (event.type !== "landed-trick" || !event.trick || !takeoff) continue;
        const surface = supportOf(live),
          trick = trickById.get(event.trick);
        landings.push({
          from: takeoff.level,
          to: levelOf(surface),
          motif: surface.motif,
          pro: Boolean(trick.risky),
          short: event.quality === "ZU KURZ",
          ticks: Math.round(live.jumpTime * 60),
          heightDifference: surface.y - takeoff.y,
          quality: event.quality,
        });
        takeoff = null;
      }
    },
  });
  return {
    landings,
    lostPoints: ledger.dropEvents
      .filter((event) => !event.dead)
      .reduce((sum, event) => sum + event.points, 0),
    drops: ledger.dropEvents.length,
    score: run.score,
    dead: run.dead,
  };
}

// Course-only view: every lower->upper and upper->upper transition in the generated course, independent of any bot.
function courseTransitions(seed, untilDistance) {
  const course = new Run(seed);
  course.distance = untilDistance;
  course.generate();
  const required = course.entities
    .filter((entity) => !entity.optional)
    .sort((a, b) => a.at - b.at);
  const transitions = [];
  for (let index = 1; index < required.length; index++) {
    const upper = course.entities.find(
      (entity) =>
        entity.optional &&
        Math.abs(
          entity.at +
            entity.length / 2 -
            required[index].at -
            required[index].length / 2,
        ) < 0.01,
    );
    if (!upper) continue;
    const previousUpper = course.entities.find(
      (entity) =>
        entity.optional &&
        Math.abs(
          entity.at +
            entity.length / 2 -
            required[index - 1].at -
            required[index - 1].length / 2,
        ) < 0.01,
    );
    transitions.push({
      kind: "lower->upper",
      heightDifference: upper.y - required[index - 1].y,
      at: nearEdge(upper),
    });
    if (previousUpper)
      transitions.push({
        kind: "upper->upper",
        heightDifference: upper.y - previousUpper.y,
        at: nearEdge(upper),
      });
  }
  return transitions;
}

const report = [];
report.push(
  `PRO needs >= ${PRO_MINIMUM_TICKS} airborne ticks (${round((PRO_MINIMUM_TICKS * 1000) / 60)} ms); the longest normal trick needs >= ${LONGEST_NORMAL_TICKS} ticks. Flat jump = ${airtimeTicks(0)} ticks; +3.4 m (upper rail, same base height) = ${airtimeTicks(3.4)} ticks.`,
);
const thresholdHeights = [];
for (let height = 3.2; height <= 3.7; height += 0.0005)
  if (airtimeTicks(height) < PRO_MINIMUM_TICKS) {
    thresholdHeights.push(height);
    break;
  }
report.push(
  `A PRO trick can no longer complete once the landing surface is more than ${round(thresholdHeights[0], 3)} m above the take-off height.`,
);

const groups = [
  ["a", false],
  ["b", false],
  ["c", false],
  ["a", true],
  ["b", true],
];
const rows = [],
  summaryRows = [];
for (const [botKey, risky] of groups) {
  const records = seeds.map((seed) => measure(botKey, seed, risky));
  const landings = records.flatMap((record) => record.landings);
  const label = `${botKey}${risky ? " + always PRO" : " (random trick)"}`;
  for (const [from, to] of [
    ["lower", "lower"],
    ["lower", "upper"],
    ["upper", "lower"],
    ["upper", "upper"],
  ]) {
    const subset = landings.filter(
      (landing) => landing.from === from && landing.to === to,
    );
    if (!subset.length) continue;
    const pro = subset.filter((landing) => landing.pro),
      normal = subset.filter((landing) => !landing.pro);
    const share = (part, whole) =>
      whole.length ? round((100 * part.length) / whole.length, 1) + " %" : "-";
    rows.push([
      label,
      `${from}->${to}`,
      subset.length,
      share(
        subset.filter((landing) => landing.short),
        subset,
      ),
      share(
        pro.filter((landing) => landing.short),
        pro,
      ),
      share(
        normal.filter((landing) => landing.short),
        normal,
      ),
      Math.min(...subset.map((landing) => landing.ticks)),
      round(
        quantile(
          subset.map((landing) => landing.ticks),
          0.5,
        ),
      ),
      share(
        subset.filter((landing) => landing.ticks < PRO_MINIMUM_TICKS),
        subset,
      ),
    ]);
  }
  const allShort = landings.filter((landing) => landing.short);
  summaryRows.push([
    label,
    landings.length,
    round((100 * allShort.length) / landings.length, 2) + " %",
    round(allShort.length / records.length, 2),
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
report.push("\n### Q5a ZU KURZ by jump type (source level -> landing level)");
report.push(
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
);
report.push(`\n### Q5b per run of ${seconds} s`);
report.push(
  markdownTable(
    [
      "bot",
      "trick landings",
      "ZU KURZ share",
      "ZU KURZ landings per run (mean)",
      "of which dropped an open combo (mean)",
      "points lost to ZU KURZ per run (mean)",
      "p90 lost",
      "median final score",
      "deaths",
    ],
    summaryRows,
  ),
);

const transitions = seeds.flatMap((seed) => courseTransitions(seed, 2000));
const courseRows = ["lower->upper", "upper->upper"].map((kind) => {
  const subset = transitions.filter((transition) => transition.kind === kind);
  const impossible = subset.filter(
    (transition) =>
      airtimeTicks(transition.heightDifference) < PRO_MINIMUM_TICKS,
  );
  return [
    kind,
    subset.length,
    round(
      quantile(
        subset.map((transition) => transition.heightDifference),
        0.1,
      ),
      3,
    ),
    round(
      quantile(
        subset.map((transition) => transition.heightDifference),
        0.5,
      ),
      3,
    ),
    round(
      quantile(
        subset.map((transition) => transition.heightDifference),
        0.9,
      ),
      3,
    ),
    round((100 * impossible.length) / subset.length, 1) + " %",
  ];
});
report.push(
  "\n### Q5c course geometry only (first 2000 m of every seed): can a PRO trick complete on the way to an upper rail?",
);
report.push(
  markdownTable(
    [
      "transition",
      "count",
      "height diff p10",
      "median",
      "p90",
      "PRO can never complete",
    ],
    courseRows,
  ),
);

const text = report.join("\n");
writeOutput("q5-report.md", text);
console.log(text);
