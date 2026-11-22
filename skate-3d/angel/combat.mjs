// Hits in the angel section: the angel's shots against the enemies (points, chain) and enemy
// shots or contact against the angel (the end of the section), plus the state digest of a run.
import { CHAIN, ENEMIES, ENEMY_SHOT, FIRE, PLAYER } from "./constants.mjs";
import { touches } from "./enemies.mjs";
import { keepWhere } from "./shots.mjs";

function kill(run, enemy) {
  run.chain = run.time - run.lastKill <= CHAIN.window ? run.chain + 1 : 1;
  run.lastKill = run.time;
  run.bestChain = Math.max(run.bestChain, run.chain);
  const points = ENEMIES[enemy.kind].points * run.multiplier;
  run.score += points;
  run.kills++;
  run.onEvent({ type: "kill", kind: enemy.kind, x: enemy.x, y: enemy.y, points, chain: run.chain });
}

export function hitEnemies(run) {
  for (const shot of run.shots) {
    const enemy = run.enemies.find(
      (candidate) => candidate.hp > 0 && touches(candidate, shot.x, shot.y, FIRE.radius),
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

export function hitAngel(run) {
  if (run.invulnerable || run.invincible) return;
  const reach = PLAYER.radius + ENEMY_SHOT.radius;
  const shot = run.enemyShots.find((candidate) => {
    const dx = candidate.x - run.x;
    const dy = candidate.y - run.y;
    return dx * dx + dy * dy <= reach * reach;
  });
  const enemy = shot
    ? null
    : run.enemies.find((candidate) => touches(candidate, run.x, run.y, PLAYER.radius));
  if (!shot && !enemy) return;
  run.over = true;
  run.cause = shot ? "shot" : enemy.kind;
  run.onEvent({ type: "over", cause: run.cause, x: run.x, y: run.y });
}

export function angelDigest(run) {
  const { ticks, x, y, score, kills, chain, bestChain, spawned, over, cause, seed } = run;
  return {
    ...{ ticks, x, y, score, kills, chain, bestChain, spawned, over, cause, seed },
    enemies: run.enemies.map((enemy) => [enemy.kind, enemy.x, enemy.y, enemy.hp]),
    shots: run.shots.length,
    enemyShots: run.enemyShots.map((shot) => [shot.x, shot.y]),
  };
}
