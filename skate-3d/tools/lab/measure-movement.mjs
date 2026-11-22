// Free movement in the frame (gate C, second showing, 2026-11-22): how fast the rider answers A/D
// in the picture, how far he gets per second of holding, how quickly the camera brings him back,
// and what that costs the preview at Fire in real bot runs. Simulated tick by tick (sim/frame.mjs).
//   reaction:  ms from the key press until the rider moves at least one game pixel per frame
//              (1/16 unit per tick) against the camera, and until he is four game pixels away
//   path:      offset after 0.25 / 0.5 / 1 s of holding, and after 3 s (settled), in % of 36 units
//              (1440×900 at ratio 2; one game pixel there is 2.5 CSS px)
//   return:    seconds until half of the offset is gone after letting go of a 1 s hold
//   preview:   rider bot σ 80 ms: how much later the near edge of a free or brake target enters
//              the frame at Fire with the real offset than with the rider at rest
import { FIXED_STEP, TEMPO } from "../../sim/constants.mjs";
import { cruiseTempo, riderAnchor } from "../../sim/frame.mjs";
import { flowStage } from "../../sim/flow.mjs";
import { Run } from "../../sim/run.mjs";
import { TakeoffPlanner } from "./plan.mjs";
import {
  VIEW_WIDTHS,
  farEdge,
  nearEdge,
  nextRequired,
  supportOf,
} from "./run-copy.mjs";
import {
  dispersedSeeds,
  gaussianSource,
  markdownTable,
  quantile,
} from "./stats.mjs";

const GAME_PIXEL = 1 / 16;
const WIDTH = VIEW_WIDTHS.desk;
const FIRE = 2;
const SECONDS = (time) => Math.round(time / FIXED_STEP);

// A rider on a long pad at a tempo case: the start tempo (Cruise) or the top stage at Fire.
function padRun(fire) {
  const run = new Run(10);
  run.entities = [];
  run.lastRoute = { at: 1e9, length: 10, y: 0 };
  const pad = run.addSurface("platform", { at: 1e5, y: 0, length: 2e5 });
  run.support = pad.id;
  if (fire) {
    run.time = 10;
    run.distance = TEMPO.stageLength * 7;
    run.base = TEMPO.stageMax;
    run.flow.value = 95;
  }
  for (let tick = 0; tick < SECONDS(3); tick++) {
    if (fire) run.flow.value = 95;
    run.tick(FIXED_STEP);
  }
  return run;
}

function holdCase(fire, action, inAir) {
  const run = padRun(fire);
  if (inAir) {
    run.setAction("jump", true);
    run.tick(FIXED_STEP);
    run.setAction("jump", false);
  }
  run.setAction(action, true);
  const start = run.offset;
  const result = { pixelMs: null, fourPixelMs: null, at: {} };
  let previous = start;
  for (let tick = 1; tick <= SECONDS(inAir ? 1 : 3); tick++) {
    if (fire) run.flow.value = 95;
    run.tick(FIXED_STEP);
    const moved = Math.abs(run.offset - start);
    if (
      result.pixelMs === null &&
      Math.abs(run.offset - previous) >= GAME_PIXEL
    )
      result.pixelMs = tick * FIXED_STEP * 1000;
    if (result.fourPixelMs === null && moved >= 4 * GAME_PIXEL)
      result.fourPixelMs = tick * FIXED_STEP * 1000;
    for (const mark of [0.25, 0.5, 1, 3])
      if (tick === SECONDS(mark)) result.at[mark] = moved / WIDTH;
    previous = run.offset;
  }
  result.tempo = run.speed;
  result.anchor = riderAnchor(cruiseTempo(run));
  if (inAir) return result;
  // Return: a fresh 1 s hold, then let go and time half the way back.
  const back = padRun(fire);
  back.setAction(action, true);
  for (let tick = 0; tick < SECONDS(1); tick++) back.tick(FIXED_STEP);
  back.setAction(action, false);
  const released = Math.abs(back.offset);
  for (let tick = 1; tick <= SECONDS(5); tick++) {
    if (fire) back.flow.value = 95;
    back.tick(FIXED_STEP);
    if (Math.abs(back.offset) <= released / 2) {
      result.halfBack = tick * FIXED_STEP;
      break;
    }
  }
  return result;
}

// Rider bot σ 80 ms as in measure-survival.mjs (markings, flip tap); records the preview of every free or brake jump
// at Fire with the real offset and with the rider at rest.
function previewRun(seed, limitSeconds) {
  const run = new Run(seed);
  const noise = gaussianSource(seed ^ (80 * 7919));
  const planner = new TakeoffPlanner();
  const shift = () => (noise() * 80) / 1000;
  const records = [];
  let watched = null;
  let airTicks = 0;
  while (!run.dead && run.time < limitSeconds) {
    const { axis, press } = planner.next(run, shift);
    run.setAction("push", axis > 0);
    run.setAction("brake", axis < 0);
    run.setAction("jump", press);
    // A flip tap in every flight, like the rider bot, so the flow reaches Fire.
    airTicks = run.support === null ? airTicks + 1 : 0;
    run.setAction("flip", run.didJump && airTicks === 3);
    run.tick(FIXED_STEP);
    const support = supportOf(run);
    if (!support) continue;
    if (watched?.support !== support.id) {
      const target = nextRequired(run, support);
      watched =
        target && target.demand !== "push"
          ? {
              support: support.id,
              target,
              end: farEdge(support),
              real: null,
              rest: null,
            }
          : { support: support.id };
      if (watched.target) records.push(watched);
    }
    if (!watched.target || flowStage(run.flow) !== FIRE) continue;
    const ahead = (1 - riderAnchor(cruiseTempo(run))) * WIDTH;
    const gap = nearEdge(watched.target) - run.distance;
    const left = (watched.end - run.distance) / run.speed;
    if (watched.real === null && gap <= ahead - run.offset) watched.real = left;
    if (watched.rest === null && gap <= ahead) watched.rest = left;
  }
  return records.filter(
    (record) => record.real !== null && record.rest !== null,
  );
}

const percent = (value) => `${(value * 100).toFixed(1)} %`;
const ms = (value) => (value === null ? "–" : `${Math.round(value)} ms`);

export function measureMovement({ seeds = 100, limitSeconds = 300 } = {}) {
  const cases = [
    ["Start 13 m/s", false],
    ["Etappe 6, Fire", true],
  ].flatMap(([label, fire]) =>
    [
      ["D", "push", false],
      ["A", "brake", false],
      ["D nur in der Luft", "push", true],
      ["A nur in der Luft", "brake", true],
    ].map(([key, action, inAir]) => ({
      label,
      key,
      ...holdCase(fire, action, inAir),
    })),
  );
  const previews = dispersedSeeds(seeds).flatMap((seed) =>
    previewRun(seed, limitSeconds),
  );
  // Later than at rest by the offset (a target already in view at the landing loses nothing).
  const losses = previews.map((record) => record.rest - record.real);
  const lossP90 = quantile(losses, 0.9);
  const lossMax = Math.max(...losses);
  const later = losses.filter((loss) => loss > 1e-9).length / losses.length;
  const ground = cases.filter((row) => !row.key.includes("Luft"));
  return {
    id: "movement",
    metrics: {
      reactionPixelMs: Math.max(...ground.map((row) => row.pixelMs)),
      pathAfterSecondStart: cases[0].at[1],
      previewLossFireP90: lossP90,
    },
    markdown: [
      `### Bewegung im Bild (Sichtbreite ${WIDTH} Einheiten, 1 Spiel-Pixel = 1/16 Einheit)`,
      "Reaktion: Zeit vom Tastendruck, bis die Figur gegen die Kamera mindestens ein Spiel-Pixel pro Bild wandert, bzw. vier Spiel-Pixel weit ist. Weg: Abstand von der Ruheposition in % der Bildbreite. Zurück: Zeit, bis nach 1 s Halten die Hälfte des Wegs wieder weg ist.",
      markdownTable(
        [
          "Tempo",
          "Taste",
          "Ruhe bei",
          "1 px/Bild nach",
          "4 px nach",
          "Weg 0,25 s",
          "0,5 s",
          "1 s",
          "3 s",
          "zurück (halb)",
        ],
        cases.map((row) => [
          `${row.label} (${row.tempo.toFixed(1)} m/s)`,
          row.key,
          percent(row.anchor),
          ms(row.pixelMs),
          ms(row.fourPixelMs),
          percent(row.at[0.25]),
          percent(row.at[0.5]),
          percent(row.at[1]),
          row.at[3] === undefined ? "–" : percent(row.at[3]),
          row.halfBack === undefined ? "–" : `${row.halfBack.toFixed(2)} s`,
        ]),
      ),
      `Vorschau im Lauf (Bot σ 80 ms, ${seeds} Seeds, freie Sprünge und Bremssteine bei Fire, ${previews.length} Sprünge): Die Nahkante kommt durch den Versatz bei ${percent(later)} der Sprünge später ins Bild, p90 ${lossP90.toFixed(2)} s, höchstens ${lossMax.toFixed(2)} s später als mit der Figur in Ruhe.`,
    ].join("\n\n"),
  };
}
