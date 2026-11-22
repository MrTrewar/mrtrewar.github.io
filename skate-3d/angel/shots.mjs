// The angel's automatic fire (spec 16.3) and the shot lists. Level 1: two parallel feathers of
// light from the hands every 0.11 s; from 25 s two more fly at a slant; from 50 s every 0.09 s.
import { FIRE } from "./constants.mjs";

export const fireInterval = (time) =>
  time >= FIRE.fastAfter ? FIRE.fastInterval : FIRE.interval;

export function volley(x, y, time) {
  const top = y + FIRE.muzzle;
  const shots = [
    { x: x - FIRE.hands, y: top, vx: 0, vy: FIRE.speed },
    { x: x + FIRE.hands, y: top, vx: 0, vy: FIRE.speed },
  ];
  if (time < FIRE.spreadAfter) return shots;
  shots.push(
    { x: x - FIRE.hands, y: top, vx: -FIRE.spreadVx, vy: FIRE.speed },
    { x: x + FIRE.hands, y: top, vx: FIRE.spreadVx, vy: FIRE.speed },
  );
  return shots;
}

// Moves every shot and drops those that left the field (margin of one unit), in place.
export function moveShots(list, dt, { width, height }) {
  let kept = 0;
  for (const shot of list) {
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    const inside =
      shot.y > -1 &&
      shot.y < height + 1 &&
      shot.x > -width / 2 - 1 &&
      shot.x < width / 2 + 1;
    if (inside && !shot.spent) list[kept++] = shot;
  }
  list.length = kept;
}

// Keeps the items for which keep() is true, in place (no new array per tick).
export function keepWhere(list, keep) {
  let kept = 0;
  for (const item of list) if (keep(item)) list[kept++] = item;
  list.length = kept;
}
