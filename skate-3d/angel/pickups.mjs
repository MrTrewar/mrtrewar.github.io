// Pickups on the field: they sink slowly (field scale) and are collected within reach of the
// angel's chest. Collecting applies the power-up (power.mjs) or, for a shock wave, strikes at
// once (combat.mjs), and reports the event for the HUD and the sound.
import { POWER } from "./constants.mjs";
import { shockwave } from "./combat.mjs";
import { applyPickup } from "./power.mjs";

export function collectPickup(run, pickup, x = run.x, y = run.y) {
  const event = applyPickup(run, pickup.kind);
  if (pickup.kind === "shock") shockwave(run);
  run.onEvent({ ...event, x, y });
}

export function movePickups(run, dt) {
  let kept = 0;
  for (const pickup of run.pickups) {
    pickup.y -= POWER.fall * run.scale * dt;
    pickup.age += dt;
    const dx = pickup.x - run.x;
    const dy = pickup.y - run.y;
    if (run.collecting && dx * dx + dy * dy <= POWER.reach * POWER.reach) {
      collectPickup(run, pickup, pickup.x, pickup.y);
      continue;
    }
    if (pickup.y > -1.5) run.pickups[kept++] = pickup;
  }
  run.pickups.length = kept;
}
