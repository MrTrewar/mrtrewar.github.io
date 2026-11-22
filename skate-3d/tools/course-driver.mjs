// QA only: plans the take-off from the visible geometry for ride-v5 and, since gate C, the tempo
// input the markings ask for (push gap: push, stones and brake targets: brake).
// Works on a Run and on inspectGame() data (surfaces instead of entities).
import { FIXED_STEP, PUSH, TEMPO } from "../sim/constants.mjs";
import { airReach } from "../sim/obstacles.mjs";
import { airtime } from "../sim/physics.mjs";

const nearEdge = (surface) => surface.at - surface.length / 2;
const farEdge = (surface) => surface.at + surface.length / 2;
// From a support this much higher than a push target the drop alone carries the rider.
const PUSH_DROP = 1;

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
  // The key held through the flight adds the air correction (travel tempo = speed / push factor).
  const axis = Math.sign(run.push - 1);
  const travel =
    run.speed * flight + axis * airReach(run.speed / run.push, flight);
  const aim = target.optional
    ? nearEdge(target) + Math.min(target.length * 0.2, run.speed * 0.2)
    : Math.min(target.at, nearEdge(target) + run.speed * 0.45);
  const lastChance = farEdge(support) - run.speed * FIXED_STEP * 2;
  const late = run.distance >= lastChance;
  const jump = run.distance + travel >= aim || late;
  return { jump, late, target, airtime: flight, aim };
}

// Axis the markings ask for: +1 push, -1 brake, 0 none. In the air the key of the take-off stays
// held through the flight (air control adds its reach, since gate C second showing); a free jump
// flies without a key. After a bail the rider pushes until the slowdown is gone (pushing shakes it
// off faster).
export function planTempo(run, wild = true) {
  if (run.support === null) return Math.sign(run.launchPush - 1);
  const plan = nextTarget(run, wild);
  if (!plan || plan.target.optional) return 0;
  const { support, target } = plan;
  if (target.demand === "brake" || target.motif === "stone") return -1;
  // Off the stones only after the brake target: the gap after it is sized for braking.
  if (support.motif === "brake") return -1;
  const bailing = run.sinceBail < TEMPO.bailSeconds + TEMPO.bailRecovery;
  if (target.demand === "push" || bailing)
    return support.y - target.y < PUSH_DROP ? 1 : 0;
  return 0;
}

// One tick of a rider who follows the markings: the axis, and a jump only once push or brake has
// settled (or at the last chance), so the arc is planned with the final tempo.
export function drive(run, wild = true) {
  const axis = planTempo(run, wild);
  const plan = run.support === null ? null : planJump(run, wild);
  const settled =
    axis > 0
      ? run.push >= PUSH.max - 1e-9
      : axis < 0
        ? run.push <= PUSH.min + 1e-9
        : true;
  return { axis, plan, jump: Boolean(plan?.jump && (settled || plan.late)) };
}
