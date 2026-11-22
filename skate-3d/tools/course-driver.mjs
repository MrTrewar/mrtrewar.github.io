// QA only: plans the take-off from the visible geometry for ride-v5 (no push or brake input).
// Works on a Run and on inspectGame() data (surfaces instead of entities).
import { FIXED_STEP } from "../sim/constants.mjs";
import { airtime } from "../sim/physics.mjs";

const nearEdge = (surface) => surface.at - surface.length / 2;
const farEdge = (surface) => surface.at + surface.length / 2;

export function nextTarget(run, wild = true) {
  const surfaces = run.entities || run.surfaces;
  const support = surfaces.find((surface) => surface.id === run.support);
  if (!support) return null;
  const end = farEdge(support);
  const next = surfaces
    .filter((surface) => !surface.optional && nearEdge(surface) >= end - 0.01)
    .sort((a, b) => a.at - b.at)[0];
  if (!next) return null;
  const upper =
    wild &&
    surfaces.find(
      (surface) =>
        surface.optional && Math.abs(farEdge(surface) - farEdge(next)) < 0.01,
    );
  return { support, target: upper || next };
}

// Jump when the arc lands at the aim point, at the latest just before the edge.
export function planJump(run, wild = true) {
  const plan = nextTarget(run, wild);
  if (!plan) return null;
  const { support, target } = plan;
  const flight = airtime(target.y - run.y);
  if (flight === null) return null;
  const travel = run.speed * flight;
  const aim = target.optional
    ? nearEdge(target) + Math.min(target.length * 0.2, run.speed * 0.2)
    : Math.min(target.at, nearEdge(target) + run.speed * 0.45);
  const lastChance = farEdge(support) - run.speed * FIXED_STEP * 2;
  const jump = run.distance + travel >= aim || run.distance >= lastChance;
  return { jump, target, airtime: flight, aim };
}
