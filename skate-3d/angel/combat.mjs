// Hits in the angel section: the angel's shots against the enemies (points, chain, drops), enemy
// shots, contact and laser beams against the angel (the end of the section unless a shield takes
// it), plus the state digest of a run.
import { CHAIN, ENEMIES, FIRE, PLAYER, SHOT_KINDS } from "./constants.mjs";
import { hittable, touches } from "./enemies.mjs";
import { endBeam } from "./foes-dunes.mjs";
import { absorbHit, dropFor } from "./power.mjs";
import { keepWhere } from "./shots.mjs";

function kill(run, enemy) {
  run.chain = run.time - run.lastKill <= CHAIN.window ? run.chain + 1 : 1;
  run.lastKill = run.time;
  run.bestChain = Math.max(run.bestChain, run.chain);
  const points = ENEMIES[enemy.kind].points * run.multiplier;
  run.score += points;
  run.kills++;
  endBeam(enemy, run);
  run.onEvent({ type: "kill", kind: enemy.kind, x: enemy.x, y: enemy.y, points, chain: run.chain });
  if (!run.dropping) return;
  const drop = dropFor(enemy, run);
  if (drop) run.spawnPickup(drop, enemy.x, enemy.y);
}

export function hitEnemies(run) {
  for (const shot of run.shots) {
    const enemy = run.enemies.find(
      (candidate) => hittable(candidate) && touches(candidate, shot.x, shot.y, FIRE.radius),
    );
    if (!enemy) continue;
    shot.spent = true;
    enemy.hp--;
    if (enemy.hp > 0) run.onEvent({ type: "hit", kind: enemy.kind, x: shot.x, y: shot.y });
    else kill(run, enemy);
  }
  keepWhere(run.shots, (shot) => !shot.spent);
  keepWhere(run.enemies, (enemy) => enemy.hp > 0);
}

// Distance from the angel to a beam's line (only ahead of its origin).
function onBeam(run, beam) {
  const along = (run.x - beam.x) * beam.dx + (run.y - beam.y) * beam.dy;
  if (along < 0) return false;
  const across = (run.x - beam.x) * beam.dy - (run.y - beam.y) * beam.dx;
  const reach = beam.width / 2 + PLAYER.radius;
  return across * across <= reach * reach;
}

function findHit(run) {
  const shot = run.enemyShots.find((candidate) => {
    const reach = PLAYER.radius + SHOT_KINDS[candidate.kind].radius;
    const dx = candidate.x - run.x;
    const dy = candidate.y - run.y;
    return dx * dx + dy * dy <= reach * reach;
  });
  if (shot) return { cause: "shot", shot };
  const enemy = run.enemies.find((candidate) => touches(candidate, run.x, run.y, PLAYER.radius));
  if (enemy) return { cause: enemy.kind };
  const beam = run.beams.find((candidate) => candidate.step === "fire" && onBeam(run, candidate));
  return beam ? { cause: "laser" } : null;
}

export function hitAngel(run) {
  if (run.invulnerable || run.invincible) return;
  const hit = findHit(run);
  if (!hit) return;
  if (absorbHit(run)) {
    if (hit.shot) hit.shot.spent = true;
    keepWhere(run.enemyShots, (shot) => !shot.spent);
    run.onEvent({ type: "shield", x: run.x, y: run.y });
    return;
  }
  run.over = true;
  run.cause = hit.cause;
  run.shotKind = hit.shot?.kind ?? null;
  run.onEvent({ type: "over", cause: run.cause, x: run.x, y: run.y });
}

export function angelDigest(run) {
  const { ticks, x, y, score, kills, chain, bestChain, spawned, over, cause, seed, world } = run;
  return {
    ...{ ticks, x, y, score, kills, chain, bestChain, spawned, over, cause, seed, world },
    enemies: run.enemies.map((enemy) => [enemy.kind, enemy.x, enemy.y, enemy.hp, enemy.step]),
    shots: run.shots.length,
    enemyShots: run.enemyShots.map((shot) => [shot.kind, shot.x, shot.y]),
    beams: run.beams.map((beam) => [beam.step, beam.x, beam.y, beam.dx, beam.dy]),
    pickups: run.pickups.map((pickup) => [pickup.kind, pickup.x, pickup.y]),
    power: { ...run.power },
  };
}
