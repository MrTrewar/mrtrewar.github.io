// Building blocks for the enemy kinds of the angel section: sway curves, sinking onto a hover
// line, aimed shots and turning a direction by a small angle. State code: basic arithmetic and
// Math.sqrt only, so a section replays exactly.
import { ENEMY_SHOT } from "./constants.mjs";

// A triangle wave rounded off at its turns (a sine-like sway without trigonometry), −1 … 1.
export function sway(phase) {
  const part = phase - Math.floor(phase);
  const triangle = 1 - 4 * Math.abs(part - 0.5);
  return triangle * (1.5 - 0.5 * triangle * triangle);
}

// A sharp zigzag, −1 … 1.
export function zigzag(phase) {
  const part = phase - Math.floor(phase);
  return 1 - 4 * Math.abs(part - 0.5);
}

export function unit(x, y) {
  const length = Math.sqrt(x * x + y * y) || 1;
  return [x / length, y / length];
}

// Sinks the enemy towards its hover line (share of the field height); true once it is there.
export function sinkTo(enemy, run, dt, speed) {
  const line = enemy.hover * run.height;
  enemy.y = Math.max(line, enemy.y - speed * run.pace * dt);
  return enemy.y <= line;
}

// Moves along x on a sway around the enemy's base, `weave` units either side.
export function weaveAround(enemy, dt, period) {
  enemy.phase += dt / period;
  enemy.x = enemy.baseX + enemy.weave * sway(enemy.phase);
}

// Counts the enemy's fire timer down; true (and rearmed) when a shot is due.
export function due(enemy, dt, every) {
  enemy.fireTimer -= dt;
  if (enemy.fireTimer > 0) return false;
  enemy.fireTimer += every;
  return true;
}

// Direction to the angel; null when it is closer than the minimum distance or not below.
export function aimAt(run, x, y) {
  const dx = run.x - x;
  const dy = run.y - y;
  const length = Math.sqrt(dx * dx + dy * dy);
  if (length < ENEMY_SHOT.minDistance || dy > -2) return null;
  return [dx / length, dy / length];
}

export function shot(kind, x, y, dx, dy, speed) {
  return { kind, x, y, vx: dx * speed, vy: dy * speed };
}

// Turns (dx, dy) by the angle whose cosine and sine are given.
export const turn = (dx, dy, cos, sin) => [
  dx * cos - dy * sin,
  dx * sin + dy * cos,
];

// Turns (dx, dy) by a small angle (radians) and keeps it a unit vector.
export function spin(dx, dy, angle) {
  const cos = 1 - (angle * angle) / 2;
  const [x, y] = turn(dx, dy, cos, angle);
  return unit(x, y);
}

// cos and sin of 0.12, 0.25 and 0.3 rad as numbers (no trigonometry in state code).
export const SMALL_TURN = Object.freeze({
  cos: 0.9928086358538663,
  sin: 0.11971220728891936,
});
export const FAN_TURN = Object.freeze({
  cos: 0.955336489125606,
  sin: 0.29552020666133955,
});
