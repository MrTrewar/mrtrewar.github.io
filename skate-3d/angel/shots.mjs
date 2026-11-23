// Shot lists of the angel section: the angel's feathers of light (volleys in power.mjs) and the
// enemies' shots, some of them thrown (bananas fall with gravity `ay`, exactly per tick).
// Thrown shots may rise above the field before they come down.
export function moveShots(list, dt, { width, height }) {
  let kept = 0;
  for (const shot of list) {
    const ay = shot.ay ?? 0;
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt + (ay * dt * dt) / 2;
    shot.vy += ay * dt;
    const top = height + (ay ? 12 : 1);
    const inside =
      shot.y > -1 &&
      shot.y < top &&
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
