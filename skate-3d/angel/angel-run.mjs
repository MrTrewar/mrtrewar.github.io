// One angel section (spec 16): the angel, its automatic fire, the waves of enemies of the world
// it fell in, their shots and beams, power-ups (power.mjs, drops.mjs, pickups.mjs, feathers.mjs)
// and the end on the first unshielded hit. Field
// coordinates: x from −width/2 to width/2, y from 0 (bottom) to height (top); the angel's
// position is its chest, the centre of its hit circle. Fixed step, own seeds (waves and drops),
// basic arithmetic and Math.sqrt only, so a section replays exactly.
import { ANGEL_STEP, CHAIN, CLIMB, PLAYER, SPAWN } from "./constants.mjs";
import { angelDigest, hitAngel, hitEnemies } from "./combat.mjs";
import { createEnemy, enemyShots, exitOf, moveEnemy } from "./enemies.mjs";
import { createDropClock, dropOnKill, dueGift } from "./drops.mjs";
import { steerShots, wingPosts } from "./feathers.mjs";
import { fieldScale } from "./field.mjs";
import { collectPickup, movePickups } from "./pickups.mjs";
import {
  createPower,
  decayPower,
  fireInterval,
  foeTime,
  volley,
} from "./power.mjs";
import { chainMultiplier } from "./score.mjs";
import { keepWhere, moveShots } from "./shots.mjs";
import {
  bigTime,
  bigWave,
  calmFactor,
  enemyPace,
  pickWave,
  shotPace,
  waveInterval,
} from "./spawner.mjs";

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const DROP_MIX = 0x9e3779b9;
const lcg = (state) => (1664525 * state + 1013904223) >>> 0;

export class AngelRun {
  // world: 0 jungle, 1 neon, 2 dunes. spawning/firing: off in tests that place enemies by hand;
  // invincible: never ends (lab, tests); pickups: off for the lab's comparison without drops.
  constructor({
    seed = 1,
    width,
    height,
    world = 0,
    onEvent = () => {},
    spawning = true,
    firing = true,
    invincible = false,
    pickups = true,
  }) {
    Object.assign(this, {
      width,
      height,
      world,
      onEvent,
      spawning,
      firing,
      invincible,
    });
    this.dropping = pickups;
    this.collecting = pickups;
    this.seed = seed >>> 0 || 1;
    this.initialSeed = this.seed;
    this.dropSeed = (this.seed ^ DROP_MIX) >>> 0 || 1;
    this.scale = fieldScale(height);
    Object.assign(this, { time: 0, ticks: 0, x: 0, y: height * PLAYER.start });
    Object.assign(this, { axisX: 0, axisY: 0, target: null });
    Object.assign(this, {
      shots: [],
      enemies: [],
      enemyShots: [],
      beams: [],
      pickups: [],
    });
    this.power = createPower();
    this.dropClock = createDropClock();
    this.graceUntil = 0;
    this.fireTimer = 0;
    this.waveTimer = SPAWN.first;
    this.bigs = 0;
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
      dropped: 0,
    });
    this.altitude = 0;
    this.over = false;
    this.cause = null;
    this.shotKind = null;
  }

  random() {
    this.seed = lcg(this.seed);
    return this.seed / 4294967296;
  }

  dropRandom() {
    this.dropSeed = lcg(this.dropSeed);
    return this.dropSeed / 4294967296;
  }

  get invulnerable() {
    return this.time < PLAYER.invulnerable || this.time < this.graceUntil;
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
    const enemy = createEnemy(this.nextId++, kind, x, y, options, this);
    this.enemies.push(enemy);
    this.spawned++;
    return enemy;
  }

  spawnEnemyShot(x, y, vx, vy, kind = "orb") {
    this.enemyShots.push({ kind, x, y, vx, vy });
  }

  spawnPickup(kind, x, y) {
    this.pickups.push({ kind, x, y, age: 0 });
    this.dropped++;
    this.onEvent({ type: "drop", kind, x, y });
  }

  // Applies a pickup at once (tests).
  collect(pickup) {
    collectPickup(this, pickup);
  }

  // The drop decision for a shot-down enemy (combat.mjs, tests).
  dropFor(enemy) {
    dropOnKill(this, enemy);
  }

  wingPosts() {
    return wingPosts(this);
  }

  tick(dt = ANGEL_STEP) {
    if (this.over) return;
    this.time += dt;
    this.ticks++;
    this.pace = enemyPace(this.time) * this.scale;
    this.shotPace = shotPace(this.time) * this.scale;
    this.altitude += CLIMB * enemyPace(this.time) * dt;
    decayPower(this.power, dt);
    this.moveAngel(dt);
    if (this.firing) this.fire(dt);
    if (this.spawning) this.spawnWaves(dt);
    // Slow motion: enemies and their shots live on a share of the time, the waves do not.
    const share = foeTime(this.power);
    this.moveEnemies(dt * share, share);
    steerShots(this, dt);
    moveShots(this.shots, dt, this);
    moveShots(this.enemyShots, dt * share, this);
    if (this.dropping) dueGift(this);
    movePickups(this, dt);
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
      const shots = volley(this);
      this.shots.push(...shots);
      this.volleys++;
      this.shotsFired += shots.length;
      this.lastVolleySize = shots.length;
      this.fireTimer += fireInterval(this.power);
    }
  }

  spawnWaves(dt) {
    if (this.time >= bigTime(this.bigs)) {
      const big = bigWave(this.bigs++, () => this.random(), this, this.world);
      this.spawnEnemy(big.kind, big.x, big.y, big.options);
      this.onEvent({ type: "big", kind: big.kind });
    }
    this.waveTimer -= dt;
    if (this.waveTimer > 0) return;
    this.waveTimer +=
      waveInterval(this.time, this.height) * calmFactor(this.time);
    for (const enemy of pickWave(
      this.time,
      () => this.random(),
      this,
      this.world,
    ))
      this.spawnEnemy(enemy.kind, enemy.x, enemy.y, enemy.options);
  }

  moveEnemies(dt, share = 1) {
    for (const enemy of this.enemies) {
      moveEnemy(enemy, this, dt);
      enemy.velX *= share;
      enemy.velY *= share;
      for (const shot of enemyShots(enemy, this, dt)) {
        this.enemyShots.push(shot);
        this.onEvent({
          type: "enemy-shot",
          kind: shot.kind,
          x: shot.x,
          y: shot.y,
        });
      }
    }
    keepWhere(this.enemies, (enemy) => {
      const exit = exitOf(enemy, this);
      if (exit === "keep") return true;
      if (exit === "leak") {
        this.chain = 0;
        this.onEvent({ type: "leak", kind: enemy.kind });
      }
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
      shotKind: this.shotKind,
    };
  }

  digest() {
    return angelDigest(this);
  }
}
