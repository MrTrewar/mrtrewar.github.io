// Provisional generator for ride-v5 (spec 4.2) with the motifs of ride-v4 plus, since gate C
// (2026-11-22), push gaps and brake pairs (sim/obstacles.mjs). The chunk library replaces it in
// phase 5. The course depends only on the seed and the position.
//   demand: "push" or "brake" on the surface whose jump needs that input (lab and bots read it);
//           stones after the first and the brake target carry "brake"
//   cue:    "push" on the take-off surface of a push gap (drawn as a marking at its far end)
import { BOOST, PUSH, TEMPO } from "./constants.mjs";
import { OBSTACLE, brakeSpan, pushGap, stoneGap } from "./obstacles.mjs";
import {
  clamp,
  expectedBase,
  flightRange,
  stageAt,
  stageBase,
} from "./physics.mjs";

export const COURSE = Object.freeze({
  aheadMeters: 150,
  behindMeters: 25,
  startAt: 1,
  startLength: 18,
  warmupMeters: 170,
  upperRise: 3.4,
  edgeOffset: 0.5,
  minGap: 2.5,
  // Target lengths in seconds of the top tempo of the stage (spec: at least 0.32 s and 0.5 s).
  precision: Object.freeze([0.42, 0.06]),
  normal: Object.freeze([0.6, 0.25]),
  rest: Object.freeze([1, 0.3]),
  // Since gate C normal and rest targets shrink per stage by this share (down to `tightestShare`),
  // so a good rider meets tighter landings later in the run; never below `normalMin` (spec 4.2).
  tightenPerStage: 0.1,
  tightestShare: 0.5,
  normalMin: 0.5,
  // Rail and fork lengths in seconds of the middle tempo (spec 3.5: 2 to 4 s).
  rail: Object.freeze([2, 1.2]),
  fork: Object.freeze([2, 0.8]),
  // Longer targets count with this length in the gap rule, so the landing stays reachable.
  ruleLengthCap: 0.9,
  upperInset: 0.1,
  scriptRest: 1.4,
  heightStep: 0.35,
  low: -0.3,
  high: 1.2,
});

// One cycle per row. Every cycle opens with a push gap from the rest platform of the last one.
// Push gaps start from long platforms or rails; between a push target and stones lies a long
// platform or a rail (time to go from ×1.45 to ×0.5), after a brake target a long platform;
// brake2 is a run of two stones.
const MOTIFS = Object.freeze([
  Object.freeze(["push", "deck", "brake2", "rest"]),
  Object.freeze(["push", "push", "rail", "brake", "rest"]),
  Object.freeze(["push", "rail", "push", "deck", "brake", "rest"]),
  Object.freeze(["push", "fork", "fork-exit", "brake2", "log", "push", "rest"]),
  Object.freeze(["push", "push", "deck", "brake", "log", "precision", "rest"]),
]);
// From stage HARD_FROM (0-based) these denser cycles join the draw: more input obstacles in a row.
const HARD_FROM = 2;
const HARD_MOTIFS = Object.freeze([
  Object.freeze(["push", "push", "push", "brake2", "rest"]),
  Object.freeze(["push", "rail", "push", "push", "brake", "rest"]),
]);
const WARMUP = Object.freeze(["deck", "rest", "deck"]);
const WIDTHS = Object.freeze({ rail: 0.18, log: 1.1, fork: 1.6, stone: 1.4 });

export function startCourse(run) {
  run.section = 0;
  // A scripted run (tutorial) lays its motifs in order and rests after the last one.
  run.upcoming = run.script ? [...run.script] : [];
  const start = run.addSurface("platform", {
    at: COURSE.startAt,
    length: COURSE.startLength,
    width: 1.8,
    motif: "start",
  });
  run.lastRoute = start;
  return start;
}

const spread = ([low, range], random) => low + range * random();

function upcoming(run, end) {
  if (run.upcoming.length) return run.upcoming;
  if (run.script) run.upcoming.push("rest");
  else if (end < COURSE.warmupMeters)
    run.upcoming.push(WARMUP[run.section % WARMUP.length]);
  else {
    const pool =
      stageAt(end) >= HARD_FROM ? [...MOTIFS, ...HARD_MOTIFS] : MOTIFS;
    run.upcoming.push(...pool[Math.floor(run.random() * pool.length)]);
  }
  return run.upcoming;
}

export const stageShare = (stage) =>
  Math.max(COURSE.tightestShare, 1 - COURSE.tightenPerStage * stage);

function targetLength(motif, middle, top, stage, random) {
  if (motif === "precision") return top * spread(COURSE.precision, random);
  if (motif === "rail") return middle * spread(COURSE.rail, random);
  if (motif === "fork" || motif === "fork-exit")
    return middle * spread(COURSE.fork, random);
  const seconds = spread(COURSE[motif === "rest" ? "rest" : "normal"], random);
  return top * Math.max(COURSE.normalMin, seconds * stageShare(stage));
}

// Gap rule: an edge jump at the middle flow stage lands in the middle of the target.
export function ruleGap(middle, top, length, rise) {
  const counted = Math.min(length, top * COURSE.ruleLengthCap);
  const gap = flightRange(middle, rise) - counted / 2 - COURSE.edgeOffset;
  return Math.max(COURSE.minGap, gap);
}

const nextHeight = (run, from) =>
  clamp(
    from + (run.random() - 0.5) * COURSE.heightStep,
    COURSE.low,
    COURSE.high,
  );

// Stones and a short target: brake before the first stone, then quick jumps from stone to stone.
function addBrakeRun(run, place, hops) {
  const { end, cruise, groundY, y, cue } = place;
  const lenient = Boolean(run.script);
  const stoneLength = cruise * (lenient ? OBSTACLE.lenientStone : OBSTACLE.stone);
  let near =
    end +
    Math.max(
      COURSE.minGap,
      stoneGap(cruise, y - groundY, stoneLength, lenient ? OBSTACLE.lenientAim : undefined),
    );
  let stone = run.addSurface("platform", {
    y,
    at: near + stoneLength / 2,
    length: stoneLength,
    width: WIDTHS.stone,
    motif: "stone",
  });
  for (let hop = 1; hop <= hops; hop++) {
    const last = hop === hops;
    const nextY = nextHeight(run, stone.y);
    // The tutorial's brake target reaches a bit further, so a slow reaction still has time on it.
    const extra = lenient && last ? cruise * OBSTACLE.lenientTarget : 0;
    const far = near + brakeSpan(cruise, nextY - stone.y, lenient) + extra;
    const wanted = last
      ? cruise * spread(OBSTACLE.brakeTarget, () => run.random()) + extra
      : stoneLength;
    const nextNear = Math.max(near + stone.length + COURSE.minGap, far - wanted);
    stone = run.addSurface("platform", {
      y: nextY,
      at: (nextNear + far) / 2,
      length: far - nextNear,
      width: WIDTHS.stone,
      motif: last ? "brake" : "stone",
      demand: "brake",
      cue: last ? cue : undefined,
    });
    near = nextNear;
  }
  return stone;
}

function addSection(run) {
  const previous = run.lastRoute;
  const end = previous.at + previous.length / 2;
  const motif = upcoming(run, end).shift();
  const following = upcoming(run, end)[0];
  const cue = following === "push" ? "push" : undefined;
  const cruise = expectedBase(end, run.tempoScale);
  const middle = cruise * TEMPO.flowFactors[1];
  const top =
    stageBase(stageAt(end)) *
    run.tempoScale *
    TEMPO.flowFactors.at(-1) *
    (1 + BOOST.max);
  const groundY = previous.y;
  const y = nextHeight(run, groundY);
  run.section += 1;
  if (motif === "brake" || motif === "brake2") {
    const place = { end, cruise, groundY, y, cue };
    run.lastRoute = addBrakeRun(run, place, motif === "brake2" ? 2 : 1);
    return;
  }
  // Push targets, push take-offs and take-offs before stones are as long as a rest platform and
  // do not tighten: a late push jump still leaves room for the next take-off, there is room to
  // brake from a push, and the push window stays at 300 ms.
  const roomy =
    motif === "push" || cue === "push" || following?.startsWith("brake");
  const lengthMotif = roomy && motif !== "rail" ? "rest" : motif;
  // Roomy targets keep their length; the others tighten per stage.
  // The tutorial stretches rest platforms, so a slow reaction (0.45 s) still has time to push.
  const stretch = run.script && lengthMotif === "rest" ? COURSE.scriptRest : 1;
  const length =
    stretch *
    targetLength(lengthMotif, middle, top, roomy ? 0 : stageAt(end), () =>
      run.random(),
    );
  // After a brake target the gap is sized for a rider who still brakes (edge jump lands early on
  // the long target); without braking the rider just jumps earlier.
  const braked = previous.motif === "brake";
  const gap =
    motif === "push"
      ? pushGap(cruise, y - groundY, Boolean(run.script))
      : ruleGap(braked ? cruise * PUSH.min : middle, top, length, y - groundY);
  const at = end + gap + length / 2;
  const fork = motif === "fork" || motif === "fork-exit";
  run.lastRoute = run.addSurface(motif === "rail" ? "rail" : "platform", {
    y,
    at,
    length,
    width: WIDTHS[fork ? "fork" : motif] ?? 1.7,
    motif,
    route: fork ? "safe" : undefined,
    demand: motif === "push" ? "push" : undefined,
    cue,
  });
  if (!fork) return;
  const inset = middle * COURSE.upperInset;
  run.addSurface("rail", {
    y: y + COURSE.upperRise,
    at: at + inset / 2,
    length: length - inset,
    width: WIDTHS.rail,
    optional: true,
    route: "wild",
    motif,
  });
}

// Extends the course ahead of the rider and forgets what lies far behind.
// Surfaces of a scripted run carry the index of their motif in the script (`step`).
function addScriptedSection(run) {
  const serial = run.serial;
  const step = run.section;
  addSection(run);
  for (const entity of run.entities) if (entity.id > serial) entity.step = step;
}

export function extendCourse(run) {
  while (
    run.lastRoute.at + run.lastRoute.length / 2 <
    run.distance + COURSE.aheadMeters
  )
    if (run.script) addScriptedSection(run);
    else addSection(run);
  const ahead = (item) =>
    item.at + item.length / 2 > run.distance - COURSE.behindMeters;
  run.entities = run.entities.filter(ahead);
  run.props = run.props.filter(ahead);
}
