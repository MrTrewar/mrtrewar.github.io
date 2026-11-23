// The enemies of the angel section (spec 16.4): creating one of any kind, moving it and asking
// for its shots through the kind's behaviour, hit areas and when an enemy leaves the field.
// Warned attacks are not armed yet (no contact, shots pass), immune ones never take hits.
// Pure state code: basic arithmetic and Math.sqrt only.
import { ENEMIES, SPAWN } from "./constants.mjs";
import { COMMON } from "./foes-common.mjs";
import { DUNES } from "./foes-dunes.mjs";
import { JUNGLE } from "./foes-jungle.mjs";
import { NEON } from "./foes-neon.mjs";

export { sway } from "./foe-kit.mjs";

const BEHAVIOURS = Object.freeze({ ...COMMON, ...JUNGLE, ...NEON, ...DUNES });
const NONE = Object.freeze([]);

const hoverShare = (spec, options) => {
  if (options.hover !== undefined) return options.hover;
  if (options.hang !== undefined) return options.hang;
  if (Array.isArray(spec.hover)) return (spec.hover[0] + spec.hover[1]) / 2;
  if (Array.isArray(spec.hang)) return (spec.hang[0] + spec.hang[1]) / 2;
  return spec.hover ?? spec.perch ?? 0.7;
};

// options: still (no own movement unless vx/vy are given; attacks go on), vx, vy, phase, weave,
// hover/hang (share of the field height), side (1 right, −1 left for crossers).
export function createEnemy(id, kind, x, y, options = {}, run = null) {
  const spec = ENEMIES[kind];
  const enemy = {
    id,
    kind,
    x,
    y,
    baseX: x,
    vx: options.vx ?? 0,
    vy: options.vy ?? 0,
    velX: 0,
    velY: 0,
    hp: spec.hp,
    age: 0,
    still: Boolean(options.still),
    // A quarter period in, the sway starts at its centre.
    phase: (options.phase ?? 0) + 0.25,
    weave: options.weave ?? spec.weave ?? 0,
    hover: hoverShare(spec, options),
    step: "enter",
    holdLeft: spec.hold ?? 0,
    fireTimer: spec.firstShot ?? spec.firstThrow ?? 0,
    left: 0,
    shots: 0,
    armed: true,
    warn: false,
    danger: null,
    gone: false,
    halfWidth: spec.halfWidth ?? spec.radius,
    halfHeight: spec.halfHeight ?? spec.radius,
  };
  BEHAVIOURS[kind].init?.(enemy, options, run);
  return enemy;
}

export function moveEnemy(enemy, run, dt) {
  const fromX = enemy.x;
  const fromY = enemy.y;
  if (enemy.still) {
    enemy.x += enemy.vx * dt;
    enemy.y += enemy.vy * dt;
  } else BEHAVIOURS[enemy.kind].move(enemy, run, dt);
  enemy.velX = (enemy.x - fromX) / dt;
  enemy.velY = (enemy.y - fromY) / dt;
  enemy.age += dt;
}

// Shots the enemy fires this tick (a laser pyramid keeps its beam in run.beams instead).
export const enemyShots = (enemy, run, dt) =>
  BEHAVIOURS[enemy.kind].fire?.(enemy, run, dt) ?? NONE;

// Does a circle at (x, y) with radius touch the enemy's hit area? Never while it is warned.
export function touches(enemy, x, y, radius) {
  if (!enemy.armed) return false;
  if (ENEMIES[enemy.kind].shape === "circle") {
    const reach = enemy.halfWidth + radius;
    const dx = x - enemy.x;
    const dy = y - enemy.y;
    return dx * dx + dy * dy <= reach * reach;
  }
  const nearX = Math.max(
    enemy.x - enemy.halfWidth,
    Math.min(x, enemy.x + enemy.halfWidth),
  );
  const nearY = Math.max(
    enemy.y - enemy.halfHeight,
    Math.min(y, enemy.y + enemy.halfHeight),
  );
  const dx = x - nearX;
  const dy = y - nearY;
  return dx * dx + dy * dy <= radius * radius;
}

export const hittable = (enemy) =>
  enemy.armed && !ENEMIES[enemy.kind].immune && enemy.hp > 0;

// Half the height an enemy covers (when it has left the field below).
export const enemyReach = (enemy) => enemy.halfHeight;

// "keep", "gone" (left as part of its attack or climbed away) or "leak" (escaped: breaks the chain).
export function exitOf(enemy, run) {
  if (enemy.gone) return "gone";
  const below = enemy.y < -SPAWN.exit - enemy.halfHeight;
  const aside = Math.abs(enemy.x) - enemy.halfWidth > run.width / 2 + 3;
  const over = enemy.y - enemy.halfHeight > run.height + 7;
  if (!below && !aside && !over) return "keep";
  return over || ENEMIES[enemy.kind].passing ? "gone" : "leak";
}
