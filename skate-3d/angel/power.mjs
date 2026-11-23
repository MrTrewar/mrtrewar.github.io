// Power-ups of the angel section (user, 2026-11-23): "rate" fires faster, "spread" adds barrels,
// three levels each; a level falls back one step after POWER.levelTime without a new pickup of
// its kind. "shield" takes one hit, then the angel is safe for a moment and both levels drop one
// step. Big enemies always drop one, tough ones sometimes, light ones rarely. Drops draw from
// their own random stream, so the waves do not depend on what was shot down.
import { ENEMIES, FIRE, POWER } from "./constants.mjs";

export const createPower = () => ({
  rate: 0,
  spread: 0,
  shield: false,
  rateLeft: 0,
  spreadLeft: 0,
});

export const fireInterval = (power) => POWER.rateIntervals[power.rate];

// One volley: two parallel feathers, every spread level adds a slanted pair.
export function volley(x, y, power) {
  const top = y + FIRE.muzzle;
  const shots = [
    { x: x - FIRE.hands, y: top, vx: 0, vy: FIRE.speed },
    { x: x + FIRE.hands, y: top, vx: 0, vy: FIRE.speed },
  ];
  for (let level = 0; level < power.spread; level++) {
    const vx = POWER.spreadVx[level];
    shots.push(
      { x: x - FIRE.hands, y: top, vx: -vx, vy: FIRE.speed },
      { x: x + FIRE.hands, y: top, vx, vy: FIRE.speed },
    );
  }
  return shots;
}

function decayLevel(power, key, dt) {
  if (power[key] === 0) return;
  const clock = `${key}Left`;
  power[clock] -= dt;
  if (power[clock] > 0) return;
  power[key]--;
  power[clock] += POWER.levelTime;
}

export function decayPower(power, dt) {
  decayLevel(power, "rate", dt);
  decayLevel(power, "spread", dt);
}

// Applies a pickup; returns the event for the HUD and the sound.
export function collect(run, pickup) {
  const { power } = run;
  const { kind } = pickup;
  if (kind === "shield") {
    power.shield = true;
    return { type: "power", kind, level: 1 };
  }
  const full = power[kind] === 3;
  if (full) run.score += POWER.bonus;
  power[kind] = Math.min(3, power[kind] + 1);
  power[`${kind}Left`] = POWER.levelTime;
  return { type: "power", kind, level: power[kind], full };
}

// The shield takes a hit: true if it did.
export function absorbHit(run) {
  const { power } = run;
  if (!power.shield) return false;
  power.shield = false;
  for (const key of ["rate", "spread"]) {
    power[key] = Math.max(0, power[key] - 1);
    power[`${key}Left`] = POWER.levelTime;
  }
  run.graceUntil = run.time + POWER.shieldGrace;
  return true;
}

// What a kill drops: null or a kind. Big enemies: a shield now and then, otherwise the level
// that is lower (rate on a tie); the others: rate or spread by chance.
export function dropFor(enemy, run) {
  const spec = ENEMIES[enemy.kind];
  const roll = run.dropRandom();
  const { power } = run;
  if (spec.big) {
    if (roll < 0.3 && !power.shield) return "shield";
    return power.spread < power.rate ? "spread" : "rate";
  }
  const chance =
    spec.hp >= POWER.toughFrom ? POWER.toughChance : POWER.lightChance;
  if (roll >= chance) return null;
  return roll < chance / 2 ? "rate" : "spread";
}

// Pickups sink slowly (field scale) and are collected within reach of the angel's chest.
export function movePickups(run, dt) {
  let kept = 0;
  for (const pickup of run.pickups) {
    pickup.y -= POWER.fall * run.scale * dt;
    pickup.age += dt;
    const dx = pickup.x - run.x;
    const dy = pickup.y - run.y;
    if (run.collecting && dx * dx + dy * dy <= POWER.reach * POWER.reach) {
      run.onEvent({ ...collect(run, pickup), x: pickup.x, y: pickup.y });
      continue;
    }
    if (pickup.y > -1.5) run.pickups[kept++] = pickup;
  }
  run.pickups.length = kept;
}
