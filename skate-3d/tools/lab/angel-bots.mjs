// Bots for the angel lab (spec 16.5) and the browser self-play: "still" never moves, the dodger
// looks ahead and steers away from shots, enemies, laser beams and announced attacks (warning
// bands and dive lines), re-deciding every `reaction` seconds; it drifts under enemies above it
// so its automatic fire hits them and, with `collect`, towards power-ups. Pure, works on an
// AngelRun or on the state the game's inspectGame() returns.
const DIRECTIONS = [
  [0, 0],
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [0.7071, 0.7071],
  [-0.7071, 0.7071],
  [0.7071, -0.7071],
  [-0.7071, -0.7071],
];
const LOOK = [0.12, 0.25, 0.4, 0.6];
const SPEED = 14;
// Cost inside an announced band or line (an enemy shot right on the angel costs about 34).
const WARNED = 20;

const near = (dx, dy, size) => (size * size) / (dx * dx + dy * dy + 0.05);

// Danger of an announced attack or a beam at (x, y): bands, rays and beam lines. Highest in the
// middle, so the cost always falls towards the nearest way out.
const graded = (distance, half) =>
  distance < half + 0.6 ? WARNED * (1 + Math.max(0, half - distance) / half) * Math.min(1, (half + 0.6 - distance) / 0.6) : 0;

function lineDanger(item, x, y) {
  if (item.type === "band")
    return graded(Math.abs((item.axis === "x" ? x : y) - item.at), item.half + 0.35);
  const along = (x - item.x) * item.dx + (y - item.y) * item.dy;
  if (along < -1) return 0;
  const across = Math.abs((x - item.x) * item.dy - (y - item.y) * item.dx);
  return graded(across, (item.width ?? 1.6) / 2 + 0.5);
}

function danger(state, x, y) {
  let worst = 0;
  for (const time of LOOK) {
    for (const shot of state.enemyShots) {
      const ay = shot.ay ?? 0;
      const dx = shot.x + shot.vx * time - x;
      const dy = shot.y + shot.vy * time + (ay * time * time) / 2 - y;
      worst = Math.max(worst, near(dx, dy, 1.3));
    }
    for (const enemy of state.enemies) {
      if (enemy.armed === false) continue;
      const dx = enemy.x + (enemy.velX ?? 0) * time - x;
      const dy = enemy.y + (enemy.velY ?? -6) * time - y;
      const size = Math.max(enemy.halfWidth ?? 1, enemy.halfHeight ?? 1) + 0.5;
      worst = Math.max(worst, near(dx, dy, size * 1.2));
    }
  }
  for (const enemy of state.enemies)
    if (enemy.danger)
      worst = Math.max(worst, lineDanger(enemy.danger, x, y));
  for (const beam of state.beams ?? [])
    worst = Math.max(worst, lineDanger(beam, x, y));
  return worst;
}

function edges(state, x, y) {
  const halfWidth = state.width / 2 - 1.6;
  const side = Math.max(0, Math.abs(x) - halfWidth + 2);
  const low = Math.max(0, 3 - y);
  const high = Math.max(0, y - state.height * 0.45);
  return side * side * 0.4 + low * low * 0.3 + high * 0.15;
}

// Prefers the x of the nearest enemy above, a little; with `collect` the nearest power-up more.
function hunt(state, x, y, collect) {
  const pickups = collect ? (state.pickups ?? []) : [];
  if (pickups.length) {
    const best = pickups.reduce((a, b) =>
      Math.abs(a.x - x) + Math.abs(a.y - y) <
      Math.abs(b.x - x) + Math.abs(b.y - y)
        ? a
        : b,
    );
    return (Math.abs(best.x - x) + Math.abs(best.y - y) * 0.6) * 0.05;
  }
  const above = state.enemies.filter(
    (enemy) => enemy.y > y + 3 && enemy.armed !== false,
  );
  if (!above.length) return Math.abs(x) * 0.01;
  const nearest = above.reduce((best, enemy) =>
    enemy.y < best.y ? enemy : best,
  );
  return Math.abs(nearest.x - x) * 0.03;
}

export function dodgeAxis(state, collect = true) {
  let best = DIRECTIONS[0];
  let bestCost = Infinity;
  for (const direction of DIRECTIONS) {
    // Only points the angel can reach: it is held inside the field.
    const x = Math.max(-state.width / 2 + 1.6, Math.min(state.width / 2 - 1.6, state.x + direction[0] * SPEED * 0.15));
    const y = Math.max(1.4, Math.min(state.height - 3.5, state.y + direction[1] * SPEED * 0.15));
    const cost =
      danger(state, x, y) + edges(state, x, y) + hunt(state, x, y, collect);
    if (cost < bestCost) {
      bestCost = cost;
      best = direction;
    }
  }
  return best;
}

// kind: "still" or "dodge"; collect: steer towards power-ups.
export function makeBot(kind, reaction = 0.25, collect = true) {
  let wait = 0;
  let axis = [0, 0];
  return (state, dt) => {
    if (kind === "still") return [0, 0];
    wait -= dt;
    if (wait > 0) return axis;
    wait = reaction;
    axis = dodgeAxis(state, collect);
    return axis;
  };
}
