// Props that read the course (spec 4.1): beats along the ideal arc of a free jump, one cassette
// per stage on the risky route, track posts on take-off surfaces that show what comes next.
// Reading of spec 4.1 (2026-11-22): the ideal arc is an edge jump at the middle flow stage (the
// gap rule); a cassette lies on the first optional upper rail of a stage; a post stands where the
// next target asks for something new: a kicker, a mushroom, a crumbling plate, a moving roof or a
// low obstacle ("!"), or the upper rail of a fork (arrow up). Push gaps and stones keep their own
// markings. Posts and beats change nothing in the ride but points.
import { BLOCKS, PHYSICS, TEMPO } from "../constants.mjs";
import { airtime, stageAt } from "../physics.mjs";
import { endHeight, farEdge, launchFactor } from "../surfaces.mjs";

const BEATS = Object.freeze({ count: 5, edge: 0.12 });
const POST_SIGNS = Object.freeze({
  kicker: "kicker",
  deck: null,
  mushroom: "mushroom",
  crumble: "!",
  mover: "!",
  block: "!",
  fork: "up",
});
const POST_BACK = 1.2;

// Beats on the arc of an edge jump from `support` onto `target`, at the middle flow stage of
// `tempo` (the cruise tempo, or the pushed one for a push gap).
export function addBeats(run, support, target, tempo) {
  const lift = support.lift ?? 0;
  const y0 = endHeight(support);
  const flight = airtime(target.y - y0, lift);
  if (flight === null) return;
  const speed = TEMPO.flowFactors[1] * tempo;
  const velocity = PHYSICS.jumpVelocity * launchFactor(support);
  const from = farEdge(support) - speed * BEATS.edge;
  for (let index = 1; index <= BEATS.count; index++) {
    const time = (flight * index) / (BEATS.count + 1);
    const height = y0 + velocity * time - (PHYSICS.gravity * time * time) / 2;
    run.addProp("beat", {
      at: from + speed * time,
      y: height + BLOCKS.beatHeight,
    });
  }
}

// One cassette per stage on the risky route: on the first optional upper rail of the stage, or,
// in a stage without a fork, at the top of the pushed arc over the first push gap of its high
// point (only a full push and a jump at the edge reach it).
function placeCassette(run, at, y) {
  const stage = stageAt(at);
  if (run.cassetteStage === stage) return;
  run.cassetteStage = stage;
  run.addProp("cassette", { at, y: y + BLOCKS.beatHeight, stage });
}

export const addCassette = (run, rail) => placeCassette(run, rail.at, rail.y);

export function addCassetteArc(run, support, target, tempo) {
  const speed = TEMPO.flowFactors[1] * tempo;
  const velocity = PHYSICS.jumpVelocity * launchFactor(support);
  const top = velocity / PHYSICS.gravity;
  const from = farEdge(support) - speed * BEATS.edge;
  const height = (velocity * velocity) / (2 * PHYSICS.gravity);
  if (airtime(target.y - endHeight(support), support.lift ?? 0) === null) return;
  placeCassette(run, from + speed * top, endHeight(support) + height);
}

// A post at the far end of `support` when `target` asks for something new.
export function addPost(run, support, kind) {
  const sign = POST_SIGNS[kind];
  if (!sign || support.type !== "platform" || support.bounce) return;
  run.addProp("post", {
    at: farEdge(support) - POST_BACK,
    y: endHeight(support),
    sign,
  });
}
