// One angel section (spec 16): the angel, its automatic fire, the waves of enemies, their shots,
// the chain and the end on the first hit. Field coordinates: x from −width/2 to width/2, y from
// 0 (bottom) to height (top); the angel's position is its chest, the centre of its hit circle.
// Fixed step, own seed, basic arithmetic and Math.sqrt only, so a section replays exactly.
import { ANGEL_STEP, CHAIN, CLIMB, PLAYER, SPAWN } from "./constants.mjs";
import { angelDigest, hitAngel, hitEnemies } from "./combat.mjs";
import { createEnemy, enemyReach, idolShots, moveEnemy } from "./enemies.mjs";
import { fieldScale } from "./field.mjs";
import { chainMultiplier } from "./score.mjs";
import { fireInterval, keepWhere, moveShots, volley } from "./shots.mjs";
import { enemyPace, pickWave, shotPace, waveInterval } from "./spawner.mjs";

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

export class AngelRun {
  // spawning/firing: off in tests that place enemies by hand; invincible: never ends (lab, tests).
  constructor({
    seed = 1,
    width,
    height,
    onEvent = () => {},
    spawning = true,
    firing = true,
    invincible = false,
  }) {
    Object.assign(this, {
      width,
      height,
      onEvent,
      spawning,
      firing,
      invincible,
    });
    this.seed = seed >>> 0 || 1;
    this.initialSeed = this.seed;
    this.scale = fieldScale(height);
    this.time = 0;
    this.ticks = 0;
    this.x = 0;
    this.y = height * PLAYER.start;
    this.axisX = 0;
    this.axisY = 0;
    this.target = null;
    this.shots = [];
    this.enemies = [];
    this.enemyShots = [];
    this.fireTimer = 0;
    this.waveTimer = SPAWN.first;
    this.nextId = 1;
    this.pace = this.scale;
    this.shotPace = this.scale;
    Object.assign(this, {
      score: 0,
      kills: 0,
      chain: 0,
      bestChain: 0,
      lastKill: -99,
    });
    Object.assign(this, {
      volleys: 0,
      shotsFired: 0,
      lastVolleySize: 0,
      spawned: 0,
    });
    this.altitude = 0;
    this.over = false;
    this.cause = null;
  }

  random() {
    this.seed = (1664525 * this.seed + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  get invulnerable() {
    return this.time < PLAYER.invulnerable;
  }

  get multiplier() {
    return chainMultiplier(this.chain);
  }

  // Keys: −1 … 1 per axis (y up). A touch target, when set, wins over the keys.
  setAxis(x, y) {
    this.axisX = clamp(x, -1, 1);
    this.axisY = clamp(y, -1, 1);
  }

  setTarget(point) {
    this.target = point ? { x: point.x, y: point.y } : null;
  }

  spawnEnemy(kind, x, y, options = {}) {
    const enemy = createEnemy(this.nextId++, kind, x, y, options);
    this.enemies.push(enemy);
    this.spawned++;
    return enemy;
  }

  spawnEnemyShot(x, y, vx, vy) {
    this.enemyShots.push({ x, y, vx, vy });
  }

  tick(dt = ANGEL_STEP) {
    if (this.over) return;
    this.time += dt;
    this.ticks++;
    this.pace = enemyPace(this.time) * this.scale;
    this.shotPace = shotPace(this.time) * this.scale;
    this.altitude += CLIMB * enemyPace(this.time) * dt;
    this.moveAngel(dt);
    if (this.firing) this.fire(dt);
    if (this.spawning) this.spawnWaves(dt);
    this.moveEnemies(dt);
    moveShots(this.shots, dt, this);
    moveShots(this.enemyShots, dt, this);
    hitEnemies(this);
    if (this.chain && this.time - this.lastKill > CHAIN.window) this.chain = 0;
    hitAngel(this);
  }

  moveAngel(dt) {
    if (this.target) {
      const dx = this.target.x - this.x;
      const dy = this.target.y - this.y;
      const length = Math.sqrt(dx * dx + dy * dy);
      const reach = PLAYER.touchSpeed * dt;
      const share = length <= reach ? 1 : reach / length;
      this.x += dx * share;
      this.y += dy * share;
    } else {
      const length = Math.sqrt(
        this.axisX * this.axisX + this.axisY * this.axisY,
      );
      const norm = length > 1 ? 1 / length : 1;
      this.x += this.axisX * norm * PLAYER.speed * dt;
      this.y += this.axisY * norm * PLAYER.speed * dt;
    }
    this.x = clamp(
      this.x,
      -this.width / 2 + PLAYER.side,
      this.width / 2 - PLAYER.side,
    );
    this.y = clamp(this.y, PLAYER.bottom, this.height - PLAYER.top);
  }

  fire(dt) {
    this.fireTimer -= dt;
    while (this.fireTimer <= 1e-9) {
      const shots = volley(this.x, this.y, this.time);
      this.shots.push(...shots);
      this.volleys++;
      this.shotsFired += shots.length;
      this.lastVolleySize = shots.length;
      this.fireTimer += fireInterval(this.time);
    }
  }

  spawnWaves(dt) {
    this.waveTimer -= dt;
    if (this.waveTimer > 0) return;
    this.waveTimer += waveInterval(this.time);
    for (const enemy of pickWave(this.time, () => this.random(), this))
      this.spawnEnemy(enemy.kind, enemy.x, enemy.y, enemy.options);
  }

  moveEnemies(dt) {
    for (const enemy of this.enemies) {
      moveEnemy(enemy, this, dt);
      for (const shot of idolShots(enemy, this, dt)) {
        this.enemyShots.push(shot);
        this.onEvent({ type: "enemy-shot", x: shot.x, y: shot.y });
      }
    }
    keepWhere(this.enemies, (enemy) => {
      const below = enemy.y < -SPAWN.exit - enemyReach(enemy);
      const aside = Math.abs(enemy.x) > this.width / 2 + 4;
      if (!below && !aside) return true;
      this.chain = 0;
      this.onEvent({ type: "leak", kind: enemy.kind });
      return false;
    });
  }

  result() {
    return {
      score: this.score,
      kills: this.kills,
      time: this.time,
      bestChain: this.bestChain,
      altitude: Math.floor(this.altitude),
      cause: this.cause,
    };
  }

  digest() {
    return angelDigest(this);
  }
}
