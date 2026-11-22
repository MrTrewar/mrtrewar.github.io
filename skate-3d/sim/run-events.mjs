// What a landing, a grind and a banked or lost combo do to a Run (spec 3.4 to 3.6).
import { FLOW, GRIND, LANDING, TEMPO, TRICK } from "./constants.mjs";
import { addFlow, specialActive } from "./flow.mjs";
import { QUALITY, judgeLanding } from "./landing.mjs";
import { stageAt } from "./physics.mjs";
import {
  addPoints,
  addTrick,
  comboValue,
  holdRing,
  isOpen,
  newCombo,
} from "./scoring.mjs";
import { boostLanding } from "./tempo.mjs";
import { trickName } from "./trick-names.mjs";
import { piecePoints, spinHalves, trickPieces } from "./tricks.mjs";

const FLOW_BY_QUALITY = Object.freeze({
  perfect: FLOW.perfect,
  clean: FLOW.clean,
  sketchy: FLOW.sketchy,
  bail: FLOW.bail,
});

export function gainFlow(run, amount) {
  if (addFlow(run.flow, amount)) run.onEvent({ type: "special", active: true });
}

export const newStats = () => ({
  lands: 0,
  perfect: 0,
  clean: 0,
  sketchy: 0,
  bails: 0,
  rails: 0,
  specials: 0,
  banks: 0,
  airTime: 0,
  grindTime: 0,
  longestGrind: 0,
  beats: 0,
  cassettes: 0,
  gaps: 0,
});

export function bankCombo(run) {
  if (!isOpen(run.combo)) return;
  const points = comboValue(run.combo);
  const links = run.combo.links;
  run.points += points;
  run.bestLine = Math.max(run.bestLine, points);
  run.stats.banks += 1;
  run.combo = newCombo();
  if (links >= 3) gainFlow(run, FLOW.bankBonus);
  run.onEvent({ type: "bank", points, links });
}

// Stage goal (spec 3.6): passing the end of stage n banks 500 × n at once.
export function stageGoal(run, stageBefore) {
  const stage = stageAt(run.distance);
  for (let finished = stageBefore + 1; finished <= stage; finished++) {
    const points = TEMPO.stageGoal * finished;
    run.points += points;
    run.onEvent({ type: "stage", stage: finished + 1, points });
  }
}

// A low obstacle touched (spec 3.6): the consequences of a BAIL landing, without a fall.
export function bumpBail(run) {
  run.stats.bails += 1;
  gainFlow(run, FLOW.bail);
  boostLanding(run, QUALITY.bail);
  dropCombo(run);
  run.sinceBail = 0;
  run.landingQuality = QUALITY.bail;
}

export function dropCombo(run) {
  run.lostCombo = comboValue(run.combo);
  run.combo = newCombo();
}

// Points factor of one landing: SPECIAL doubles, PERFECT adds half, SKETCHY halves.
function landingFactor(quality, special) {
  const specialFactor = special ? TRICK.specialFactor : 1;
  if (quality === QUALITY.perfect)
    return specialFactor * (1 + LANDING.perfectBonus);
  if (quality === QUALITY.sketchy) return specialFactor / 2;
  return specialFactor;
}

function countLanding(run, quality, tricks) {
  const { stats } = run;
  stats.lands += 1;
  if (quality === QUALITY.perfect) stats.perfect += 1;
  if (quality === QUALITY.clean) stats.clean += 1;
  if (quality === QUALITY.sketchy) stats.sketchy += 1;
  if (quality === QUALITY.bail) stats.bails += 1;
  const caught = quality === QUALITY.perfect || quality === QUALITY.clean;
  if (caught) stats.specials += tricks.filter((trick) => trick.special).length;
}

// Judges the flight, books its tricks and returns { quality, tricks, points } (null: not judged).
export function applyLanding(run, air, onRail) {
  const quality = judgeLanding(air, onRail);
  if (!quality) return null;
  const special = air.special || specialActive(run.flow);
  const switched = quality !== QUALITY.bail && spinHalves(air) % 2 === 1;
  const tricks = trickPieces(air).map((piece) => ({
    ...trickName(piece, special),
    base: piecePoints(piece),
  }));
  if (switched && tricks.length) tricks.at(-1).base += TRICK.switchBonus;
  countLanding(run, quality, tricks);
  gainFlow(run, FLOW_BY_QUALITY[quality]);
  boostLanding(run, quality);
  if (switched) run.stance ^= 1;
  if (quality === QUALITY.bail) {
    dropCombo(run);
    run.sinceBail = 0;
    return { quality, tricks, points: 0, switched: false };
  }
  const factor = landingFactor(quality, special);
  let points = 0;
  for (const trick of tricks) {
    trick.points = addTrick(run.combo, trick.id, trick.base * factor, {
      link: quality !== QUALITY.sketchy,
    });
    points += trick.points;
  }
  run.bestCombo = Math.max(run.bestCombo, run.combo.links);
  return { quality, tricks, points, switched };
}

// Grind type from what is held at touchdown: grab = boardslide, forward = nosegrind, back = 5-0.
export function grindType(run) {
  if (run.held.grab) return "boardslide";
  if (run.axis > 0) return "nosegrind";
  if (run.axis < 0) return "fiveo";
  return "fiftyfifty";
}

export function startGrind(run, rail) {
  const type = grindType(run);
  const upper = rail.route === "wild";
  run.rail = rail.id;
  run.grind = { type, upper, time: 0, ending: false };
  holdRing(run.combo);
  const factor =
    (upper ? GRIND.upperFactor : 1) *
    (specialActive(run.flow) ? TRICK.specialFactor : 1);
  addTrick(run.combo, `grind-${type}`, GRIND.entryPoints * factor);
  run.bestCombo = Math.max(run.bestCombo, run.combo.links);
  run.stats.rails += 1;
  run.onEvent({ type: "grind", grind: type, upper });
}

// Points and flow per second; `ending` is the signal for the blinking rail end.
export function tickGrind(run, rail, dt) {
  const { grind } = run;
  run.y = rail.y;
  grind.time += dt;
  run.stats.grindTime += dt;
  run.stats.longestGrind = Math.max(run.stats.longestGrind, grind.time);
  const factor =
    (grind.upper ? GRIND.upperFactor : 1) *
    (specialActive(run.flow) ? TRICK.specialFactor : 1);
  addPoints(run.combo, GRIND.pointsPerSecond * factor * dt);
  gainFlow(run, GRIND.flowPerSecond * dt);
  const remaining = rail.at + rail.length / 2 - run.distance;
  grind.ending = remaining <= GRIND.endWarning * Math.max(1, run.speed);
}
