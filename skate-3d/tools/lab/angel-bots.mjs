// Bots for the angel lab (spec 16.5) and the browser self-play: "still" never moves, the dodger
// looks ahead and steers away from shots and enemies, re-deciding every `reaction` seconds; it
// drifts under enemies above it so its automatic fire hits them. Pure, works on an AngelRun or on
// the state the game's inspectGame() returns ({ x, y, width, height, enemies, enemyShots }).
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
const BODY = { knot: 1.3, block: 1.8, idol: 1.8, ghost: 1.3 };

function danger(state, x, y) {
  let worst = 0;
  for (const time of LOOK) {
    for (const shot of state.enemyShots) {
      const dx = shot.x + shot.vx * time - x;
      const dy = shot.y + shot.vy * time - y;
      worst = Math.max(worst, 1.6 / (dx * dx + dy * dy + 0.05));
    }
    for (const enemy of state.enemies) {
      // Only ghosts carry a velocity; the other kinds sink at about 6 units/s.
      const vx = enemy.kind === "ghost" ? enemy.vx : 0;
      const vy = enemy.kind === "ghost" ? enemy.vy : enemy.kind === "idol" ? -2 : -6;
      const dx = enemy.x + vx * time - x;
      const dy = enemy.y + vy * time - y;
      const body = BODY[enemy.kind] || 1.5;
      worst = Math.max(worst, (body * body * 1.4) / (dx * dx + dy * dy + 0.05));
    }
  }
  return worst;
}

function edges(state, x, y) {
  const halfWidth = state.width / 2 - 1.6;
  const side = Math.max(0, Math.abs(x) - halfWidth + 2);
  const low = Math.max(0, 3 - y);
  const high = Math.max(0, y - state.height * 0.45);
  return side * side * 0.4 + low * low * 0.3 + high * 0.15;
}

// Prefers the x of the nearest enemy above, a little.
function hunt(state, x, y) {
  const above = state.enemies.filter((enemy) => enemy.y > y + 3);
  if (!above.length) return Math.abs(x) * 0.01;
  const nearest = above.reduce((best, enemy) =>
    enemy.y < best.y ? enemy : best,
  );
  return Math.abs(nearest.x - x) * 0.03;
}

export function dodgeAxis(state) {
  let best = DIRECTIONS[0];
  let bestCost = Infinity;
  for (const direction of DIRECTIONS) {
    const x = state.x + direction[0] * SPEED * 0.15;
    const y = state.y + direction[1] * SPEED * 0.15;
    const cost = danger(state, x, y) + edges(state, x, y) + hunt(state, x, y);
    if (cost < bestCost) {
      bestCost = cost;
      best = direction;
    }
  }
  return best;
}

export function makeBot(kind, reaction = 0.25) {
  let wait = 0;
  let axis = [0, 0];
  return (state, dt) => {
    if (kind === "still") return [0, 0];
    wait -= dt;
    if (wait > 0) return axis;
    wait = reaction;
    axis = dodgeAxis(state);
    return axis;
  };
}
