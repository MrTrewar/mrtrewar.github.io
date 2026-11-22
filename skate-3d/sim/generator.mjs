// Provisional generator for ride-v5 (spec 4.2, gap rule) with the motifs of ride-v4. The chunk
// library replaces it in phase 5. The course depends only on the seed and the position.
import { TEMPO } from "./constants.mjs";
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
  warmupMeters: 80,
  upperRise: 3.4,
  edgeOffset: 0.5,
  minGap: 2.5,
  // Target lengths in seconds of the top tempo of the stage (spec: at least 0.32 s and 0.6 s).
  precision: Object.freeze([0.55, 0.08]),
  normal: Object.freeze([0.8, 0.3]),
  rest: Object.freeze([1.2, 0.3]),
  // Rail and fork lengths in seconds of the middle tempo (spec 3.5: 2 to 4 s).
  rail: Object.freeze([2, 1.2]),
  fork: Object.freeze([2, 0.8]),
  // Longer targets count with this length in the gap rule, so the landing stays reachable.
  ruleLengthCap: 0.9,
  upperInset: 0.1,
});

const MOTIFS = Object.freeze([
  ["deck", "fork", "fork-exit", "precision", "rail", "rest"],
  ["log", "deck", "fork", "precision", "rail", "rest"],
  ["deck", "rail", "precision", "fork", "precision", "rest"],
]);
const WARMUP = Object.freeze(["deck", "rest", "deck"]);
const WIDTHS = Object.freeze({ rail: 0.18, log: 1.1, fork: 1.6 });

export function startCourse(run) {
  run.section = 0;
  run.motifs = MOTIFS[0];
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

function pickMotif(run, end) {
  if (end < COURSE.warmupMeters) return WARMUP[run.section % WARMUP.length];
  if (run.section % 6 === 0)
    run.motifs = MOTIFS[Math.floor(run.random() * MOTIFS.length)];
  return run.motifs[run.section % 6];
}

function targetLength(motif, middle, top, random) {
  if (motif === "precision") return top * spread(COURSE.precision, random);
  if (motif === "rest") return top * spread(COURSE.rest, random);
  if (motif === "rail") return middle * spread(COURSE.rail, random);
  if (motif === "fork" || motif === "fork-exit")
    return middle * spread(COURSE.fork, random);
  return top * spread(COURSE.normal, random);
}

// Gap rule: an edge jump at the middle flow stage lands in the middle of the target.
export function ruleGap(middle, top, length, rise) {
  const counted = Math.min(length, top * COURSE.ruleLengthCap);
  const gap = flightRange(middle, rise) - counted / 2 - COURSE.edgeOffset;
  return Math.max(COURSE.minGap, gap);
}

function addSection(run) {
  const previous = run.lastRoute;
  const end = previous.at + previous.length / 2;
  const motif = pickMotif(run, end);
  const middle = expectedBase(end) * TEMPO.flowFactors[1];
  const top = stageBase(stageAt(end)) * TEMPO.flowFactors[2];
  const groundY = previous.groundY ?? previous.y;
  const y = clamp(groundY + (run.random() - 0.5) * 0.35, -0.3, 1.2);
  const length = targetLength(motif, middle, top, () => run.random());
  const gap = ruleGap(middle, top, length, y - groundY);
  const at = end + gap + length / 2;
  const fork = motif === "fork" || motif === "fork-exit";
  run.lastRoute = run.addSurface(motif === "rail" ? "rail" : "platform", {
    y,
    at,
    length,
    width: WIDTHS[fork ? "fork" : motif] ?? 1.7,
    motif,
    route: fork ? "safe" : undefined,
  });
  if (fork) {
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
  run.section += 1;
}

// Extends the course ahead of the rider and forgets what lies far behind.
export function extendCourse(run) {
  while (
    run.lastRoute.at + run.lastRoute.length / 2 <
    run.distance + COURSE.aheadMeters
  )
    addSection(run);
  run.entities = run.entities.filter(
    (entity) =>
      entity.at + entity.length / 2 > run.distance - COURSE.behindMeters,
  );
}
