// Enemies, shots, power-ups and warnings of the angel section as one InstancedMesh per shape
// (spec 7.7), placed on whole game pixels in the play scene, plus the shield ring and pixel
// bursts in the overlay. Kinds without instances draw nothing (round 2: 17 enemy shapes).
import * as THREE from "three";

import { InstanceSet } from "./angel-instances.mjs";
import { AngelMarks } from "./angel-marks.mjs";
import {
  ANGEL_COLORS,
  blockShape,
  featherShape,
  ghostShape,
  idolShape,
  knotShape,
  orbShape,
} from "./angel-shapes.mjs";
import * as DUNES from "./angel-shapes-dunes.mjs";
import * as JUNGLE from "./angel-shapes-jungle.mjs";
import * as NEON from "./angel-shapes-neon.mjs";
import * as SHOTS from "./angel-shapes-shots.mjs";
import { ParticlePool } from "./particle-pool.mjs";

const CAPACITY = Object.freeze({
  enemy: 24,
  shot: 120,
  enemyShot: 60,
  pickup: 8,
});
const ENEMY_SHAPES = () => ({
  knot: knotShape(),
  block: blockShape(),
  idol: idolShape(),
  ghost: ghostShape(),
  toucan: JUNGLE.toucanShape(),
  snake: JUNGLE.snakeShape(),
  monkey: JUNGLE.monkeyShape(),
  drone: NEON.droneShape(),
  flash: NEON.droneFlashShape(),
  scooter: NEON.scooterShape(),
  foodtruck: NEON.foodtruckShape(),
  subway: NEON.subwayShape(),
  robot: NEON.robotShape(),
  jet: NEON.jetShape(),
  scarab: DUNES.scarabShape(),
  obelisk: DUNES.obeliskShape(),
  rocket: DUNES.rocketShape(),
  flame: DUNES.flameShape(),
  pyramid: DUNES.pyramidShape(),
  sphinx: DUNES.sphinxShape(),
});
// Depth in front of the play plane: big enemies at the back, flashes over their owner.
const ENEMY_DEPTH = Object.freeze({
  block: -0.5,
  idol: -0.3,
  ghost: 0.2,
  monkey: -0.6,
  robot: -0.6,
  jet: -0.6,
  pyramid: -0.6,
  sphinx: -0.7,
  subway: -0.4,
  foodtruck: -0.4,
  flash: 0.5,
  flame: -0.1,
});
const SHOT_SHAPES = () => ({
  orb: orbShape(),
  venom: SHOTS.venomShape(),
  banana: SHOTS.bananaShape(),
  stone: SHOTS.stoneShape(),
  sand: SHOTS.sandShape(),
  bolt: SHOTS.boltShape(),
  burger: SHOTS.burgerShape(),
  doener: SHOTS.doenerShape(),
  pizza: SHOTS.pizzaShape(),
});
// Thrown shots tumble; bolts and venom fly nose first.
const SPINNING = new Set(["banana", "burger", "doener", "pizza", "stone"]);
const ALONG = new Set(["bolt", "venom"]);
const BURST_COLORS = Object.freeze({
  knot: [ANGEL_COLORS.lime, ANGEL_COLORS.leafLight],
  block: [ANGEL_COLORS.stone, ANGEL_COLORS.stoneLight],
  idol: [ANGEL_COLORS.lime, ANGEL_COLORS.stone],
  ghost: [ANGEL_COLORS.purple, ANGEL_COLORS.pale],
  toucan: ["#fff3ac", "#ffd76a", "#2a2440"],
  snake: ["#7ed957", "#2f7a3a"],
  monkey: ["#6b3b4b", "#f2c6c0", "#ffe45c"],
  drone: ["#5ce1ff", "#4a3f78"],
  scooter: ["#e84a8a", "#f4f0ff"],
  foodtruck: ["#ff5fa8", "#fff3ac", "#9fe8ff"],
  robot: ["#3d4fb8", "#5ce1ff", "#e6ecff"],
  scarab: ["#4a3a8a", "#ffd76a"],
  obelisk: ["#f0dc9a", "#5ce1ff"],
  rocket: ["#f4f0ff", "#e8435a", "#fff3ac"],
  pyramid: ["#f0dc9a", "#ff3b5c", "#ffd76a"],
  sphinx: ["#f0dc9a", "#3557e8", "#ffd76a"],
  power: ["#5ce1ff", "#9dff6a", "#c8b6ff"],
  angel: [ANGEL_COLORS.gold, ANGEL_COLORS.cream],
});
const FLASH = 0.12;
const tint = new THREE.Color();

// Screen tilt that turns a down-pointing shape towards (dx, dy).
const downAlong = (dx, dy) => Math.atan2(dx, -dy);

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
    this.shots = new InstanceSet(
      play,
      { feather: featherShape() },
      CAPACITY.shot,
      { feather: 1 },
    );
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
    this.pickups = new InstanceSet(
      play,
      {
        rate: SHOTS.rateShape(),
        spread: SHOTS.spreadShape(),
        shield: SHOTS.shieldShape(),
      },
      CAPACITY.pickup,
      { rate: 1.6, spread: 1.6, shield: 1.6 },
    );
    this.marks = new AngelMarks(play);
    this.bubble = new InstanceSet(overlay, { ring: SHOTS.bubbleShape() }, 1, {
      ring: 2,
    });
    this.particles = new ParticlePool(overlay, 260);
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
      this.shots.add("feather", shot.x, shot.y);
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
    this.pickups.end();
    this.marks.update(run);
    this.bubble.begin();
    if (run?.power?.shield && !run.over)
      this.bubble.add("ring", run.x, run.y, { tilt: time * 1.5 });
    this.bubble.end();
    this.particles.update(dt, 0, false);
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
