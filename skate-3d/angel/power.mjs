// Power-ups of the angel section (user, 2026-11-23 and 2026-11-28). "rate" fires faster and
// "spread" adds barrels, three levels each; a level falls back one step after POWER.levelTime
// without a new pickup of its kind. "shield" stacks up to three layers, each takes one hit and
// gives a moment of safety. "wing" adds a wingman that fires along (two at most). "pierce" and
// "homing" change the feathers, "slow" halves the enemies' time, "double" doubles kill points;
// these run POWER.time seconds from the last pickup. "shock" acts at once (combat.mjs). When and
// what drops: drops.mjs.
import { FIRE, POWER } from "./constants.mjs";
import { wingPosts } from "./feathers.mjs";

export const LEVELLED = Object.freeze(["rate", "spread"]);
export const TIMED = Object.freeze(["pierce", "homing", "slow", "double"]);

export const createPower = () => ({
  rate: 0,
  spread: 0,
  rateLeft: 0,
  spreadLeft: 0,
  shield: 0,
  wings: 0,
  wingsLeft: 0,
  pierce: 0,
  homing: 0,
  slow: 0,
  double: 0,
});

export const fireInterval = (power) => POWER.rateIntervals[power.rate];

// Enemies and their shots live on this share of the time.
export const foeTime = (power) => (power.slow > 0 ? POWER.slowFactor : 1);

export const killFactor = (power) =>
  power.double > 0 ? POWER.doubleFactor : 1;

// One volley: two parallel feathers, every spread level adds a slanted pair, every wingman one
// feather of its own. Pierce and homing mark the feathers fired while they run.
export function volley(run) {
  const { x, power } = run;
  const top = run.y + FIRE.muzzle;
  const feather = (fromX, fromY, vx) => {
    const shot = { x: fromX, y: fromY, vx, vy: FIRE.speed };
    if (power.pierce > 0) shot.pierce = [];
    if (power.homing > 0) shot.homing = true;
    return shot;
  };
  const shots = [
    feather(x - FIRE.hands, top, 0),
    feather(x + FIRE.hands, top, 0),
  ];
  for (let level = 0; level < power.spread; level++) {
    const vx = POWER.spreadVx[level];
    shots.push(
      feather(x - FIRE.hands, top, -vx),
      feather(x + FIRE.hands, top, vx),
    );
  }
  for (const post of wingPosts(run))
    shots.push(feather(post.x, post.y + FIRE.muzzle, 0));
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
  for (const key of LEVELLED) decayLevel(power, key, dt);
  for (const key of TIMED) power[key] = Math.max(0, power[key] - dt);
  if (power.wings === 0) return;
  power.wingsLeft -= dt;
  if (power.wingsLeft <= 0) power.wings = 0;
}

// A stacking kind: one more up to `most`; at the top the pickup brings bonus points instead.
function stack(run, key, most) {
  const full = run.power[key] === most;
  if (full) run.score += POWER.bonus;
  run.power[key] = Math.min(most, run.power[key] + 1);
  return { level: run.power[key], full };
}

// Applies a pickup to the run's power; returns the event for the HUD and the sound.
export function applyPickup(run, kind) {
  const { power } = run;
  const event = { type: "power", kind };
  if (LEVELLED.includes(kind)) {
    power[`${kind}Left`] = POWER.levelTime;
    return { ...event, ...stack(run, kind, 3) };
  }
  if (kind === "shield")
    return { ...event, ...stack(run, kind, POWER.shieldMax) };
  if (kind === "wing") {
    power.wingsLeft = POWER.time.wing;
    return {
      ...event,
      ...stack(run, "wings", POWER.wingMax),
      seconds: POWER.time.wing,
    };
  }
  if (TIMED.includes(kind)) {
    power[kind] = POWER.time[kind];
    return { ...event, seconds: POWER.time[kind] };
  }
  return event;
}

// A shield layer takes a hit: true if one did.
export function absorbHit(run) {
  const { power } = run;
  if (power.shield === 0) return false;
  power.shield--;
  run.graceUntil = run.time + POWER.shieldGrace;
  return true;
}
