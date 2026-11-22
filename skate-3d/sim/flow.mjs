// Flow bar 0..100 (spec 3.6): stages Cruise, Flow (34) and Fire (67); at 100 SPECIAL runs for
// 8 s (specials unlocked, points ×2), then the bar stands at 60.
import { FLOW } from "./constants.mjs";

export const STAGES = Object.freeze(["cruise", "flow", "fire"]);

export function newFlow() {
  return { value: 0, special: 0 };
}

export const flowStage = (flow) =>
  flow.special > 0 || flow.value >= FLOW.fireAt
    ? 2
    : flow.value >= FLOW.flowAt
      ? 1
      : 0;

export const specialActive = (flow) => flow.special > 0;

// Returns true when this change started SPECIAL.
export function addFlow(flow, amount) {
  if (flow.special > 0) return false;
  flow.value = Math.max(0, Math.min(FLOW.max, flow.value + amount));
  if (flow.value < FLOW.max) return false;
  flow.special = FLOW.specialSeconds;
  return true;
}

// Decay (since gate C over the whole bar, so without tricks the rider falls back to Cruise) and
// the SPECIAL clock. Returns true when SPECIAL just ended.
export function tickFlow(flow, dt) {
  if (flow.special > 0) {
    flow.special = Math.max(0, flow.special - dt);
    if (flow.special > 0) return false;
    flow.value = FLOW.afterSpecial;
    return true;
  }
  flow.value = Math.max(0, flow.value - FLOW.decayPerSecond * dt);
  return false;
}
