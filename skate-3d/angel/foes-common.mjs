// Kinds of the angel section that come in every world: a falling ruin block and a dark ghost that
// follows the angel while it is above it, then flies straight on.
import { ENEMIES } from "./constants.mjs";

const block = {
  move(enemy, run, dt) {
    enemy.y -= ENEMIES.block.speed * run.pace * dt;
  },
};

const ghost = {
  init(enemy) {
    enemy.steering = true;
  },
  move(enemy, run, dt) {
    const spec = ENEMIES.ghost;
    const speed = spec.speed * run.pace;
    if (enemy.age === 0) enemy.vy = -speed;
    enemy.steering = enemy.steering && enemy.y > run.y + spec.above;
    if (enemy.steering) {
      const dx = run.x - enemy.x;
      const dy = run.y - enemy.y;
      const length = Math.sqrt(dx * dx + dy * dy) || 1;
      const blend = Math.min(1, spec.steer * dt);
      enemy.vx += ((dx / length) * speed - enemy.vx) * blend;
      enemy.vy += ((dy / length) * speed - enemy.vy) * blend;
    }
    enemy.x += enemy.vx * dt;
    enemy.y += enemy.vy * dt;
  },
};

export const COMMON = Object.freeze({ block, ghost });
