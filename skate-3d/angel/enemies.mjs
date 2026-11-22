// The four enemy kinds of the angel section (spec 16.4): how each one moves, when a stone idol
// fires and what a hit area looks like. Pure state code: basic arithmetic and Math.sqrt only.
import { ENEMIES, ENEMY_SHOT } from "./constants.mjs";

// A triangle wave rounded off at its turns (a sine-like sway without trigonometry), −1 … 1.
export function sway(phase) {
  const part = phase - Math.floor(phase);
  const triangle = 1 - 4 * Math.abs(part - 0.5);
  return triangle * (1.5 - 0.5 * triangle * triangle);
}

// options: still (no own movement unless vx/vy are given), vx, vy, phase, weave, hover (share of
// the field height for an idol's hover line).
export function createEnemy(id, kind, x, y, options = {}) {
  const spec = ENEMIES[kind];
  return {
    id,
    kind,
    x,
    y,
    baseX: x,
    vx: options.vx ?? 0,
    vy: options.vy ?? 0,
    hp: spec.hp,
    age: 0,
    still: Boolean(options.still),
    // A quarter period in, the sway starts at its centre.
    phase: (options.phase ?? 0) + 0.25,
    weave: options.weave ?? spec.weave ?? 0,
    hover: options.hover ?? 0.7,
    step: "enter",
    holdLeft: spec.hold ?? 0,
    fireTimer: spec.firstShot ?? 0,
    steering: kind === "ghost",
  };
}

function moveKnot(enemy, run, dt) {
  const spec = ENEMIES.knot;
  enemy.y -= spec.speed * run.pace * dt;
  enemy.phase += dt / spec.period;
  enemy.x = enemy.baseX + enemy.weave * sway(enemy.phase);
}

function moveIdol(enemy, run, dt) {
  const spec = ENEMIES.idol;
  const speed = spec.speed * run.pace;
  if (enemy.step === "enter") {
    enemy.y -= speed * dt;
    if (enemy.y <= enemy.hover * run.height) enemy.step = "hold";
    return;
  }
  if (enemy.step === "hold") {
    enemy.holdLeft -= dt;
    if (enemy.holdLeft <= 0) enemy.step = "leave";
    return;
  }
  enemy.y -= speed * 0.8 * dt;
}

function moveGhost(enemy, run, dt) {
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
}

export function moveEnemy(enemy, run, dt) {
  if (enemy.still) {
    enemy.x += enemy.vx * dt;
    enemy.y += enemy.vy * dt;
  } else if (enemy.kind === "knot") moveKnot(enemy, run, dt);
  else if (enemy.kind === "idol") moveIdol(enemy, run, dt);
  else if (enemy.kind === "ghost") moveGhost(enemy, run, dt);
  else enemy.y -= ENEMIES.block.speed * run.pace * dt;
  enemy.age += dt;
}

const idolInterval = (time) => {
  const spec = ENEMIES.idol;
  return Math.max(spec.fireFast, spec.fireSlow - time / spec.fireGain);
};

// Shots a stone idol fires this tick: aimed at the angel, from 40 s a fan of three. It never
// fires from below the angel, from outside the field or from closer than 6 units.
export function idolShots(enemy, run, dt) {
  if (enemy.kind !== "idol" || enemy.y > run.height - 0.5) return [];
  enemy.fireTimer -= dt;
  if (enemy.fireTimer > 0) return [];
  enemy.fireTimer += idolInterval(run.time);
  const dx = run.x - enemy.x;
  const dy = run.y - enemy.y;
  const length = Math.sqrt(dx * dx + dy * dy);
  if (length < ENEMY_SHOT.minDistance || dy > -ENEMIES.ghost.above) return [];
  const speed = ENEMY_SHOT.speed * run.shotPace;
  const vx = (dx / length) * speed;
  const vy = (dy / length) * speed;
  const shots = [{ x: enemy.x, y: enemy.y - 0.6, vx, vy }];
  if (run.time < ENEMY_SHOT.fanFrom) return shots;
  const { fanCos: cos, fanSin: sin } = ENEMY_SHOT;
  shots.push(
    {
      x: enemy.x,
      y: enemy.y - 0.6,
      vx: vx * cos - vy * sin,
      vy: vx * sin + vy * cos,
    },
    {
      x: enemy.x,
      y: enemy.y - 0.6,
      vx: vx * cos + vy * sin,
      vy: -vx * sin + vy * cos,
    },
  );
  return shots;
}

// Does a circle at (x, y) with radius touch the enemy's hit area?
export function touches(enemy, x, y, radius) {
  const spec = ENEMIES[enemy.kind];
  if (spec.shape === "circle") {
    const reach = spec.radius + radius;
    const dx = x - enemy.x;
    const dy = y - enemy.y;
    return dx * dx + dy * dy <= reach * reach;
  }
  const nearX = Math.max(
    enemy.x - spec.halfWidth,
    Math.min(x, enemy.x + spec.halfWidth),
  );
  const nearY = Math.max(
    enemy.y - spec.halfHeight,
    Math.min(y, enemy.y + spec.halfHeight),
  );
  const dx = x - nearX;
  const dy = y - nearY;
  return dx * dx + dy * dy <= radius * radius;
}

// Half the height an enemy covers (when it has left the field below).
export function enemyReach(enemy) {
  const spec = ENEMIES[enemy.kind];
  return spec.shape === "circle" ? spec.radius : spec.halfHeight;
}
