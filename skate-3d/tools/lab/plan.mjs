// Take-off planning for lab bots (since gate C): read the marking of the next target (push gap,
// stones, brake target) for the tempo input, and aim at the middle of the exact press window at
// the current speed. `shiftSeconds` moves the press by a timing error.
// Phase 5: no plan towards a joined surface (the rider rolls onto it), a crumbling plate carries
// only until it falls, kickers lift the arc, and a low obstacle on the support is cleared first
// (the arc's middle over it, with the same timing error).
import { PUSH } from "../../sim/constants.mjs";
import { travelTempo } from "../../sim/frame.mjs";
import { airtime } from "../../sim/physics.mjs";
import { blockAhead, planTempo } from "../course-driver.mjs";
import { CRUMBLE_PRESSES, pressDistance, pressWindow } from "./press-window.mjs";
import {
  FIXED_STEP,
  farEdge,
  nextRequired,
  supportOf,
  upperRailOf,
} from "./run-copy.mjs";

// The surface the bot wants next: the upper rail of a fork when `wild`, else the required one.
export function plannedTarget(run, wild) {
  const support = supportOf(run);
  if (!support) return null;
  const required = nextRequired(run, support);
  if (!required || required.joined) return null;
  const upper = wild ? upperRailOf(run.entities, required) : null;
  return { support, target: upper || required };
}

// True when the push factor has reached what the axis asks for (the speed stays from now on).
export function tempoSettled(run, axis) {
  if (axis > 0) return run.push >= PUSH.max - 1e-9;
  if (axis < 0) return run.push <= PUSH.min + 1e-9;
  return Math.abs(run.push - 1) < 1e-9;
}

// Plan for the current support: where to press (distance) and the expected flight time. The
// window is taken from `from` (where the rider reached the support), so its middle stays put.
export function planTakeoff(run, wild = false, shiftSeconds = 0, from = run.distance, axis = 0) {
  const planned = plannedTarget(run, wild);
  if (!planned) return null;
  const { support, target } = planned;
  // The bot keeps its key held through the flight (air control, since gate C second showing).
  const air = axis ? { travel: travelTempo(run), push: run.push, axis } : null;
  // A crumbling plate: presses left from `from` until it falls (touched when the rider landed).
  const until = support.crumble
    ? CRUMBLE_PRESSES -
      Math.round((run.time - support.touched) / FIXED_STEP) +
      Math.round((run.distance - from) / (run.speed * FIXED_STEP))
    : Infinity;
  const window = pressWindow(from, support, target, run.speed, air, until);
  const middle = pressDistance(from, window, run.speed);
  const lastChance = farEdge(support) - run.speed * FIXED_STEP * 2;
  return {
    ...planned,
    window,
    speed: run.speed,
    flight: airtime(target.y - support.y, support.lift ?? 0),
    pressAt:
      middle === null ? lastChance : middle + shiftSeconds * run.speed,
  };
}

// Plans once per support and again when the speed has moved by more than `tolerance`.
// `tempo: false` never pushes or brakes (the "only jump" bot).
export class TakeoffPlanner {
  constructor({ wild = false, tempo = true, tolerance = 0.01 } = {}) {
    this.wild = wild;
    this.tempo = tempo;
    this.tolerance = tolerance;
    this.plan = null;
    this.support = null;
  }

  // A low obstacle ahead on the support: press with the arc's middle over it (± the error).
  clearBlock(run, block, axis, shift) {
    if (this.block !== block.id) {
      this.block = block.id;
      this.blockShift = shift(run.support);
    }
    const flight = airtime(0);
    const pressAt =
      block.at - (run.speed * flight) / 2 + this.blockShift * run.speed;
    // The plan towards the next target starts again once the obstacle lies behind.
    this.plan = null;
    this.support = null;
    return { axis, press: run.distance >= pressAt, plan: null };
  }

  // Axis to hold and whether to press now; `shift(support)` gives the timing error per support.
  next(run, shift = () => 0) {
    const axis = this.tempo ? planTempo(run, this.wild) : 0;
    const grounded = run.support !== null;
    const block = grounded ? blockAhead(run) : null;
    if (block) return this.clearBlock(run, block, axis, shift);
    // Rolled off the edge: the window may reach into the coyote time.
    const coyote = !grounded && !run.didJump && run.coyote > 0;
    if (!grounded && !coyote) return { axis, press: false, plan: this.plan };
    if (grounded && this.support !== run.support) {
      this.support = run.support;
      this.shift = shift(run.support);
      this.from = run.distance;
      this.plan = null;
    }
    const stale =
      grounded &&
      (!this.plan ||
        Math.abs(run.speed - this.plan.speed) > this.tolerance * this.plan.speed);
    if (stale)
      this.plan = planTakeoff(run, this.wild, this.shift, this.from, axis);
    if (!this.plan) return { axis, press: false, plan: null };
    const late =
      coyote ||
      run.distance >= farEdge(this.plan.support) - run.speed * FIXED_STEP * 2;
    const ready = tempoSettled(run, axis) || late;
    return { axis, press: ready && run.distance >= this.plan.pressAt, plan: this.plan };
  }
}
