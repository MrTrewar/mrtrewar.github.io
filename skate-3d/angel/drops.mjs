// When and what the angel section drops (user, 2026-11-28: "die powerups sollten früher kommen und
// sollte deutlich mehr geben auch schilde"). A clock arms the next kill; if nothing is shot down
// in time, a gift falls from the top by itself, so the first power-up is on the field within
// DROPS.first + DROPS.force seconds whatever the player does. The opening is a fire upgrade, then
// a shield; after that the kinds come by weight. Drops draw from their own random stream, so the
// waves do not depend on what was shot down.
import { DROPS, ENEMIES, POWER } from "./constants.mjs";

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const KINDS = Object.freeze(Object.keys(DROPS.weights));
const TOP = Object.freeze({ rate: 3, spread: 3, shield: POWER.shieldMax });

export const createDropClock = () => ({ due: DROPS.first, count: 0 });

function weightOf(kind, power) {
  if (kind === "shield" && power.shield >= POWER.shieldMax) return 0;
  if (kind === "wing" && power.wings >= POWER.wingMax) return DROPS.fullWeight;
  if (TOP[kind] !== undefined && power[kind] >= TOP[kind])
    return DROPS.fullWeight;
  return DROPS.weights[kind];
}

function byWeight(run) {
  const weights = KINDS.map((kind) => weightOf(kind, run.power));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let pick = run.dropRandom() * total;
  for (let index = 0; index < KINDS.length; index++) {
    pick -= weights[index];
    if (pick < 0) return KINDS[index];
  }
  return KINDS[0];
}

// Always two random numbers per drop, so the stream does not depend on the branch taken.
function pickKind(run, big) {
  const { count } = run.dropClock;
  const roll = run.dropRandom();
  const weighted = byWeight(run);
  const room = run.power.shield < POWER.shieldMax;
  if (count === 0) return roll < 0.5 ? "rate" : "spread";
  if (count === 1 && room) return "shield";
  if (big && room && roll < DROPS.bigShield) return "shield";
  return weighted;
}

function drop(run, x, y, big = false) {
  const clock = run.dropClock;
  const kind = pickKind(run, big);
  const limit = run.width / 2 - DROPS.side;
  const gap = DROPS.gaps[Math.min(clock.count, DROPS.gaps.length - 1)];
  clock.count++;
  clock.due = run.time + gap;
  run.spawnPickup(kind, clamp(x, -limit, limit), y);
}

// A kill: drops for sure when the clock is due or the enemy was a big one, else by chance (not
// before the opening drop, so the first power-up always comes at the clock's first time).
export function dropOnKill(run, enemy) {
  const spec = ENEMIES[enemy.kind];
  const roll = run.dropRandom();
  const clock = run.dropClock;
  const chance =
    spec.hp >= DROPS.toughFrom ? DROPS.toughChance : DROPS.lightChance;
  const lucky = clock.count > 0 && roll < chance;
  const due = run.time >= clock.due;
  if (!spec.big && !due && !lucky) return;
  drop(run, enemy.x, Math.min(enemy.y, run.height), Boolean(spec.big));
}

// Every tick: when the clock has been due for DROPS.force seconds, a gift enters at the top.
export function dueGift(run) {
  if (run.time < run.dropClock.due + DROPS.force) return;
  const x = (run.dropRandom() * 2 - 1) * (run.width / 2 - 2 * DROPS.side);
  drop(run, x, run.height - DROPS.giftBelow);
}
