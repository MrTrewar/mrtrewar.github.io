// The angel's feathers beyond the plain volley (phase 6 round 2): where the wingmen fly and how
// homing feathers turn towards the nearest enemy. State code: basic arithmetic and Math.sqrt only.
import { FIRE, PLAYER, POWER } from "./constants.mjs";
import { hittable } from "./enemies.mjs";

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

// Places of the wingmen: the first on the left, the second on the right, kept inside the field.
export function wingPosts(run) {
  const limit = run.width / 2 - PLAYER.side / 2;
  const y = Math.max(PLAYER.bottom / 2, run.y - POWER.wingBelow);
  const posts = [];
  for (let index = 0; index < run.power.wings; index++) {
    const side = index === 0 ? -1 : 1;
    posts.push({ x: clamp(run.x + side * POWER.wingSide, -limit, limit), y });
  }
  return posts;
}

// The nearest enemy a feather can still reach: on the field, not below the feather.
function nearestAhead(shot, run) {
  let best = null;
  let bestDistance = Infinity;
  for (const enemy of run.enemies) {
    if (!hittable(enemy) || enemy.y < shot.y || enemy.y > run.height + 1)
      continue;
    if (shot.pierce?.includes(enemy.id)) continue;
    const dx = enemy.x - shot.x;
    const dy = enemy.y - shot.y;
    const distance = dx * dx + dy * dy;
    if (distance < bestDistance) {
      best = enemy;
      bestDistance = distance;
    }
  }
  return best;
}

// Homing feathers turn part of the way towards their target each tick and keep their speed.
export function steerShots(run, dt) {
  const share = Math.min(1, POWER.homingTurn * dt);
  for (const shot of run.shots) {
    if (!shot.homing) continue;
    const target = nearestAhead(shot, run);
    if (!target) continue;
    const dx = target.x - shot.x;
    const dy = target.y - shot.y;
    const length = Math.sqrt(dx * dx + dy * dy) || 1;
    const vx = shot.vx + ((dx / length) * FIRE.speed - shot.vx) * share;
    const vy = shot.vy + ((dy / length) * FIRE.speed - shot.vy) * share;
    const speed = Math.sqrt(vx * vx + vy * vy) || 1;
    shot.vx = (vx / speed) * FIRE.speed;
    shot.vy = (vy / speed) * FIRE.speed;
  }
}
