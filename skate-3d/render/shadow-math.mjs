// Where the landing shadow goes and how wide it is. Kept free of three.js for Node tests.
const MAX_WIDTH = 1.5;
const MIN_WIDTH = 0.375;
const SHRINK_PER_UNIT = 0.14;

// The highest surface whose span contains the rider and lies at or below the rider's feet.
export function surfaceBelow(run) {
  let best = null;
  for (const entity of run.entities) {
    if (Math.abs(run.distance - entity.at) > entity.length / 2) continue;
    if (entity.y > run.y + 0.05) continue;
    if (!best || entity.y > best.y) best = entity;
  }
  return best;
}

export function shadowWidth(height) {
  return Math.max(MIN_WIDTH, MAX_WIDTH - height * SHRINK_PER_UNIT);
}
