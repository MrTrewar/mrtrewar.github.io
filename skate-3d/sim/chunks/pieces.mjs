// Pieces of the chunk library (spec 4.2): one piece lays the next target of the route behind the
// last one, sized from the tempo at its position, so a chunk is a function of the stage tempo.
// The classic pieces of the provisional generator live here (deck, rest, log, precision, rail,
// push gap, fork, brake stones); the phase 5 blocks are in blocks.mjs.
//   demand: "push" or "brake" on the surface whose jump needs that input (lab and bots read it)
//   cue:    "push" on the take-off surface of a push gap (drawn as a marking at its far end)
//   joined: the rider rolls onto this surface from the one before (no jump)
import { BOOST, PUSH, TEMPO } from "../constants.mjs";
import { OBSTACLE, brakeSpan, pushGap, stoneGap } from "../obstacles.mjs";
import {
  clamp,
  expectedBase,
  flightRange,
  stageAt,
  stageBase,
} from "../physics.mjs";
import { endHeight, farEdge } from "../surfaces.mjs";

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
  normal: Object.freeze([1.0, 0.25]),
  rest: Object.freeze([1.8, 0.3]),
  // Normal and rest targets shrink per stage by this share (down to `tightestShare`), so a good
  // rider meets tighter landings later in the run; never below `normalMin` (spec 4.2).
  tightenPerStage: 0.1,
  tightestShare: 0.7,
  normalMin: 0.5,
  // Rail and fork lengths in seconds of the middle tempo (spec 3.5: 2 to 4 s of grind in a row;
  // phase 5: the longest grind of a run is 2 to 4 s, lab). The tutorial keeps its short rail.
  rail: Object.freeze([2.4, 0.8]),
  scriptRail: Object.freeze([1.5, 0.7]),
  fork: Object.freeze([1.5, 0.6]),
  // Longer targets count with this length in the gap rule, so the landing stays reachable.
  ruleLengthCap: 0.9,
  kickerAim: 0.8,
  upperInset: 0.1,
  scriptRest: 0.9,
  heightStep: 0.35,
  low: -0.3,
  high: 1.2,
});

export const WIDTHS = Object.freeze({
  rail: 0.18,
  log: 1.1,
  fork: 1.6,
  stone: 1.4,
  plain: 1.7,
});

export const spread = ([low, range], random) => low + range * random();

export const stageShare = (stage) =>
  Math.max(COURSE.tightestShare, 1 - COURSE.tightenPerStage * stage);

// Where the course ends and the tempi there: cruise (stage base), middle (Flow) and top (Fire
// with the full trick boost).
export function placeOf(run) {
  const previous = run.lastRoute;
  const end = farEdge(previous);
  const stage = stageAt(end);
  const cruise = expectedBase(end, run.tempoScale);
  return {
    previous,
    end,
    stage,
    cruise,
    middle: cruise * TEMPO.flowFactors[1],
    top:
      stageBase(stage) *
      run.tempoScale *
      TEMPO.flowFactors.at(-1) *
      (1 + BOOST.max),
    groundY: endHeight(previous),
    lift: previous.lift ?? 0,
  };
}

export function targetLength(motif, place, stage, random) {
  const { middle, top } = place;
  if (motif === "precision") return top * spread(COURSE.precision, random);
  if (motif === "rail") return middle * spread(COURSE.rail, random);
  if (motif === "fork" || motif === "fork-exit")
    return middle * spread(COURSE.fork, random);
  const seconds = spread(COURSE[motif === "rest" ? "rest" : "normal"], random);
  return top * Math.max(COURSE.normalMin, seconds * stageShare(stage));
}

// Gap rule: an edge jump at the middle flow stage lands in the middle of the target. Off a kicker
// (lift) it lands deeper (`kickerAim` of the counted length): the gap stays short enough that the
// target's near edge is in view 0.8 s before the ramp's end at Fire.
export function ruleGap(middle, top, length, rise, lift = 0) {
  const counted = Math.min(length, top * COURSE.ruleLengthCap);
  const aim = lift > 0 ? COURSE.kickerAim : 0.5;
  const gap =
    flightRange(middle, rise, lift) - counted * aim - COURSE.edgeOffset;
  return Math.max(COURSE.minGap, gap);
}

export const nextHeight = (run, from) =>
  clamp(
    from + (run.random() - 0.5) * COURSE.heightStep,
    COURSE.low,
    COURSE.high,
  );

// A piece that asks for push: a push gap, or a block piece flagged { push: true }.
export const asksPush = (piece) => piece?.kind === "push" || Boolean(piece?.push);

// Gap of a push gap to a target at height `y` (counts the lift of a kicker ramp before it).
export const pushGapTo = (run, place, y) =>
  pushGap(place.cruise, y - place.groundY, Boolean(run.script), place.lift);

// Gap to a free target: after a brake target the gap is sized for a rider who still brakes.
export function freeGap(place, length, y) {
  const { previous, cruise, middle, top, groundY, lift } = place;
  const speed = previous.motif === "brake" ? cruise * PUSH.min : middle;
  return ruleGap(speed, top, length, y - groundY, lift);
}

// Stones and a short target: brake before the first stone, then quick jumps from stone to stone.
export function addBrakeRun(run, place, hops, cue) {
  const { end, cruise, groundY } = place;
  const y = nextHeight(run, groundY);
  const lenient = Boolean(run.script);
  const stoneLength =
    cruise * (lenient ? OBSTACLE.lenientStone : OBSTACLE.stone);
  const aim = lenient ? OBSTACLE.lenientAim : undefined;
  let near =
    end +
    Math.max(COURSE.minGap, stoneGap(cruise, y - groundY, stoneLength, aim));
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
    const nextNear = Math.max(
      near + stone.length + COURSE.minGap,
      far - wanted,
    );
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

// Deck, rest, log, precision, rail, push target and the forks (safe platform + optional rail).
// `following`: the next piece (a push gap or stones need a long take-off).
export function addClassic(run, place, piece, following) {
  const { kind } = piece;
  const { end, middle, groundY } = place;
  const cue = asksPush(following) ? "push" : undefined;
  const y = nextHeight(run, groundY);
  // Push targets, push take-offs and take-offs before stones are as long as a rest platform and
  // do not tighten: a late push jump still leaves room for the next take-off, there is room to
  // brake from a push, and the push window stays at 300 ms.
  const roomy =
    kind === "push" ||
    cue === "push" ||
    Boolean(following?.kind.startsWith("brake")) ||
    // Behind a kicker: the lifted flight at Fire needs a long target.
    place.lift > 0;
  const lengthMotif = roomy && kind !== "rail" ? "rest" : kind;
  // The tutorial stretches rest platforms, so a slow reaction (0.45 s) still has time to push.
  const stretch = run.script && lengthMotif === "rest" ? COURSE.scriptRest : 1;
  const random = () => run.random();
  const length =
    run.script && kind === "rail"
      ? place.middle * spread(COURSE.scriptRail, random)
      : stretch * targetLength(lengthMotif, place, roomy ? 0 : place.stage, random);
  const gap =
    kind === "push" ? pushGapTo(run, place, y) : freeGap(place, length, y);
  const at = end + gap + length / 2;
  const fork = kind === "fork" || kind === "fork-exit";
  const surface = run.addSurface(kind === "rail" ? "rail" : "platform", {
    y,
    at,
    length,
    width: WIDTHS[fork ? "fork" : kind] ?? WIDTHS.plain,
    motif: kind,
    route: fork ? "safe" : undefined,
    demand: kind === "push" ? "push" : undefined,
    cue,
  });
  if (!fork) return surface;
  const inset = middle * COURSE.upperInset;
  run.addSurface("rail", {
    y: y + COURSE.upperRise,
    at: at + inset / 2,
    length: length - inset,
    width: WIDTHS.rail,
    optional: true,
    route: "wild",
    motif: kind,
  });
  return surface;
}
