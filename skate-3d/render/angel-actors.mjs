// Enemies, shots, power-ups and warnings of the angel section as one InstancedMesh per shape
// (spec 7.7), placed on whole game pixels in the play scene, plus the shield rings, the shock
// wave and pixel bursts in the overlay. Kinds without instances draw nothing. Shapes and pool
// sizes: angel-actor-tables.mjs.
import * as THREE from "three";

import {
  ALONG,
  BURST_COLORS,
  CAPACITY,
  ENEMY_DEPTH,
  ENEMY_SHAPES,
  FEATHER_SHAPES,
  PICKUP_SHAPES,
  SHOT_SHAPES,
  SPINNING,
  WAVE_SHAPES,
} from "./angel-actor-tables.mjs";
import { InstanceSet } from "./angel-instances.mjs";
import { AngelMarks } from "./angel-marks.mjs";
import { ParticlePool } from "./particle-pool.mjs";

const FLASH = 0.12;
// Shield rings sit behind the figure and in front of the enemies: radius of the first layer and
// what every further one adds; neighbours turn against each other.
const RING = Object.freeze({ base: 1.4, step: 0.36, depth: 0.6, turn: 0.8 });
// The shock wave runs out to this many units in this time.
const WAVE = Object.freeze({ time: 0.45, reach: 26 });
const MATE_SIZE = 0.8;
const tint = new THREE.Color();

// Screen tilt that turns a down-pointing shape towards (dx, dy).
const downAlong = (dx, dy) => Math.atan2(dx, -dy);

// The angel's shots by what they do; darts and lances that steer point along their flight.
function featherKind(shot) {
  if (shot.pierce) return "lance";
  return shot.homing ? "seeker" : "feather";
}

const featherLook = (shot) =>
  shot.homing ? { tilt: Math.atan2(-shot.vx, shot.vy) } : undefined;

function enemyLook(enemy, time) {
  if (enemy.kind === "toucan" && enemy.danger)
    return { tilt: downAlong(enemy.danger.dx, enemy.danger.dy) };
  if (enemy.form === "jet" && enemy.danger)
    return { tilt: downAlong(enemy.danger.dx, enemy.danger.dy) };
  if (enemy.kind === "scooter") return { flip: enemy.side < 0 };
  if (enemy.kind === "scarab") return { tilt: Math.sin(time * 9) * 0.2 };
  return undefined;
}

export class AngelActors {
  constructor(play, overlay) {
    this.enemies = new InstanceSet(
      play,
      ENEMY_SHAPES(),
      CAPACITY.enemy,
      ENEMY_DEPTH,
    );
    this.shots = new InstanceSet(play, FEATHER_SHAPES(), CAPACITY.shot, {
      feather: 1,
      lance: 1,
      seeker: 1,
    });
    const enemyShots = SHOT_SHAPES();
    // Enemy shots in front of everything.
    const front = Object.fromEntries(
      Object.keys(enemyShots).map((kind) => [kind, 2]),
    );
    this.enemyShots = new InstanceSet(
      play,
      enemyShots,
      CAPACITY.enemyShot,
      front,
    );
    const pickups = PICKUP_SHAPES();
    this.pickups = new InstanceSet(
      play,
      pickups,
      CAPACITY.pickup,
      Object.fromEntries(
        Object.keys(pickups).map((kind) => [
          kind,
          kind === "ring" ? RING.depth : 1.6,
        ]),
      ),
    );
    this.marks = new AngelMarks(play);
    this.bubble = new InstanceSet(overlay, WAVE_SHAPES(), CAPACITY.wave, {
      wave: 2,
    });
    this.particles = new ParticlePool(overlay, 260);
    this.waves = [];
  }

  // Draws the run's lists; the field's x = 0 is the view centre.
  update(run, dt) {
    const time = run?.time ?? 0;
    const blink = Math.floor(time / FLASH) % 2 === 0;
    this.enemies.begin();
    for (const enemy of run?.enemies ?? []) {
      const kind = enemy.form === "jet" ? "jet" : enemy.kind;
      this.enemies.add(kind, enemy.x, enemy.y, enemyLook(enemy, time));
      if (enemy.warn && !enemy.danger && blink) this.flash(enemy);
      if (enemy.kind === "rocket" && enemy.step === "launch")
        this.enemies.add("flame", enemy.x, enemy.y);
    }
    this.enemies.end();
    this.shots.begin();
    for (const shot of run?.shots ?? [])
      this.shots.add(featherKind(shot), shot.x, shot.y, featherLook(shot));
    this.shots.end();
    this.enemyShots.begin();
    for (const shot of run?.enemyShots ?? [])
      this.enemyShots.add(shot.kind, shot.x, shot.y, this.shotLook(shot, time));
    this.enemyShots.end();
    this.pickups.begin();
    for (const pickup of run?.pickups ?? [])
      this.pickups.add(pickup.kind, pickup.x, pickup.y, {
        tilt: Math.sin(pickup.age * 4) * 0.15,
      });
    this.drawMates(run, time);
    this.drawRings(run, time);
    this.pickups.end();
    this.marks.update(run);
    this.bubble.begin();
    this.drawWaves(dt);
    this.bubble.end();
    this.particles.update(dt, 0, false);
  }

  // The wingmen beside the angel, bobbing a little.
  drawMates(run, time) {
    if (!run || run.over) return;
    run
      .wingPosts()
      .forEach((post, index) =>
        this.pickups.add(
          "mate",
          post.x,
          post.y + Math.sin(time * 6 + index * 2) * 0.12,
          { width: MATE_SIZE, height: MATE_SIZE },
        ),
      );
  }

  // One ring per shield layer, each a size larger than the one inside.
  drawRings(run, time) {
    if (!run || run.over) return;
    for (let layer = 0; layer < run.power.shield; layer++) {
      const size = RING.base + layer * RING.step;
      this.pickups.add("ring", run.x, run.y, {
        tilt: time * RING.turn * (layer % 2 === 0 ? 1 : -1),
        width: size,
        height: size,
      });
    }
  }

  drawWaves(dt) {
    if (this.waves.length === 0) return;
    this.waves = this.waves.filter((wave) => wave.age < WAVE.time);
    for (const wave of this.waves) {
      const size = 1 + (wave.age / WAVE.time) * WAVE.reach;
      this.bubble.add("wave", wave.x, wave.y, { width: size, height: size });
      wave.age += dt;
    }
  }

  // A shock wave starts at the angel (event "shock").
  shock(x, y) {
    this.waves.push({ x, y, age: 0 });
    this.burst("shock", x, y, 28, 14);
  }

  // A warning light over an enemy that attacks without a line (drone burst, sphinx wave, jet).
  flash(enemy) {
    const size = Math.max(1, (enemy.halfWidth ?? 0.6) / 0.9);
    const lift = enemy.kind === "drone" ? 0 : (enemy.halfHeight ?? 0.6) * 0.4;
    this.enemies.add("flash", enemy.x, enemy.y + lift, {
      width: size,
      height: size,
    });
  }

  shotLook(shot, time) {
    if (ALONG.has(shot.kind)) return { tilt: downAlong(shot.vx, shot.vy) };
    if (SPINNING.has(shot.kind)) return { tilt: time * 7 + shot.x };
    return undefined;
  }

  // A burst of square pixels: `size` pieces in the colours of the kind.
  burst(kind, x, y, size = 14, speed = 7) {
    const colors = BURST_COLORS[kind] || BURST_COLORS.angel;
    for (let index = 0; index < size; index++) {
      const item = this.particles.spawn();
      if (!item) return;
      const angle = (index / size) * Math.PI * 2 + Math.random() * 0.4;
      const pace = speed * (0.4 + Math.random() * 0.6);
      item.life = item.total = 0.35 + Math.random() * 0.35;
      item.size = 0.18 + Math.random() * 0.16;
      item.position.set(3, y, -x);
      item.velocity.set(0, Math.sin(angle) * pace, -Math.cos(angle) * pace);
      item.gravity = -6;
      item.drag = 2.5;
      item.tint = tint.set(colors[index % colors.length]).clone();
    }
  }

  get activeParticles() {
    return this.particles.activeCount;
  }

  // Meshes that draw this frame (for diagnostics and the perf budget).
  get drawnMeshes() {
    return [
      this.enemies,
      this.shots,
      this.enemyShots,
      this.pickups,
      this.marks,
      this.bubble,
    ].reduce((sum, set) => sum + set.drawn, 0);
  }

  reset() {
    this.particles.reset();
    this.waves = [];
    for (const set of [
      this.enemies,
      this.shots,
      this.enemyShots,
      this.pickups,
      this.marks,
      this.bubble,
    ])
      set.reset();
  }
}
