// Crash effect per ground (spec 3.7 per ground, phase 5): a fall ends on the ground of the world,
// so shortly after the explosion something rises from the ground line under the rider. Jungle:
// a fountain of river water and foam (phase 5 part 1, was render/water-splash.mjs). Neon: spray
// from a puddle on the wet street, flat ripples and a few skid sparks. Dunes: a burst of sand
// grains and slow dust streaks that the wind carries. Shares the particle pool of
// pixel-effects.mjs (killed with the crash after 0.9 s).
import * as THREE from "three";

import { DUNES, JUNGLE, NEON } from "./palettes.mjs";

const tints = (list) => Object.freeze(list.map((hex) => new THREE.Color(hex)));

// Per world index. drops: thrown pieces; flat: streaks lying on the ground line; sparks: fast
// pieces along the ground (street only).
export const GROUNDS = Object.freeze([
  Object.freeze({
    id: "water",
    delay: 0.08,
    y: -8.4,
    drops: 40,
    reducedDrops: 10,
    gravity: -26,
    rise: [6, 8],
    spread: 2.5,
    tints: tints([JUNGLE.water[0], "#ffffff", JUNGLE.mist]),
    flat: Object.freeze({
      count: 6,
      tint: 1,
      life: 0.7,
      size: 0.14,
      length: 1.6,
      reach: 5,
      speed: 2.5,
    }),
    sparks: 0,
  }),
  Object.freeze({
    id: "street",
    delay: 0.06,
    y: -8.9,
    drops: 30,
    reducedDrops: 8,
    gravity: -30,
    rise: [4, 6],
    spread: 2,
    tints: tints([NEON.rain, "#ffffff", NEON.edge]),
    flat: Object.freeze({
      count: 8,
      tint: 2,
      life: 0.6,
      size: 0.1,
      length: 1.2,
      reach: 4,
      speed: 3.5,
    }),
    sparks: 10,
  }),
  Object.freeze({
    id: "sand",
    delay: 0.05,
    y: -8.6,
    drops: 36,
    reducedDrops: 10,
    gravity: -14,
    rise: [3, 5],
    spread: 3,
    tints: tints([DUNES.play.top, DUNES.play.front, DUNES.plume]),
    flat: Object.freeze({
      count: 7,
      tint: 2,
      life: 0.85,
      size: 0.22,
      length: 2.2,
      reach: 4,
      speed: -3,
    }),
    sparks: 0,
  }),
]);
const SPARK_TINT = new THREE.Color("#ffcf4d");

export class GroundSplash {
  constructor(pool) {
    this.pool = pool;
    this.reset();
  }

  reset() {
    this.pending = null;
  }

  // world: index of the world the rider fell in (0 jungle, 1 neon, 2 dunes).
  start(z, reducedMotion, world = 0) {
    this.ground = GROUNDS[world] ?? GROUNDS[0];
    this.pending = this.ground.delay;
    this.z = z;
    this.reducedMotion = reducedMotion;
    this.drops = reducedMotion ? this.ground.reducedDrops : this.ground.drops;
  }

  get waiting() {
    return this.pending !== null;
  }

  update(dt) {
    if (this.pending === null) return;
    this.pending -= dt;
    if (this.pending > 0) return;
    this.pending = null;
    for (let index = 0; index < this.drops; index++) this.drop(index);
    for (let index = 0; index < this.ground.flat.count; index++)
      this.flat(index);
    if (this.reducedMotion) return;
    for (let index = 0; index < this.ground.sparks; index++) this.spark(index);
  }

  // Flat streaks on the ground line, wider than the explosion above them.
  flat(index) {
    const item = this.pool.spawn();
    if (!item) return;
    const { flat, y } = this.ground;
    const spread = (index / (flat.count - 1) - 0.5) * 2;
    item.tint = this.ground.tints[flat.tint];
    item.total = item.life = flat.life;
    item.size = flat.size;
    item.length = flat.length;
    item.gravity = 0;
    item.position.set(0.5, y - 0.1, this.z + spread * flat.reach);
    // Water and the street spread out from the middle, sand drifts with the wind.
    const outwards = this.ground.id === "sand" ? 1 : spread;
    item.velocity.set(0, 0, outwards * flat.speed);
  }

  drop(index) {
    const item = this.pool.spawn();
    if (!item) return;
    const { rise, spread: width, y, tints: colors } = this.ground;
    const spread = (index / this.drops - 0.5) * 2;
    item.tint = colors[index % colors.length];
    item.total = item.life = 0.45 + Math.random() * 0.3;
    item.size = 0.16 + Math.random() * 0.16;
    item.gravity = this.ground.gravity;
    item.position.set(0.4, y, this.z + spread * width);
    item.rotation.set(0, 0, 0);
    item.velocity.set(
      (Math.random() - 0.5) * 2,
      rise[0] + Math.random() * rise[1] * (1 - Math.abs(spread) * 0.5),
      spread * 6 + (Math.random() - 0.5) * 2,
    );
  }

  // Skid sparks along the street: fast, low, short.
  spark(index) {
    const item = this.pool.spawn();
    if (!item) return;
    const side = index % 2 ? 1 : -1;
    item.tint = SPARK_TINT;
    item.total = item.life = 0.3 + Math.random() * 0.2;
    item.size = 0.08;
    item.length = 0.4;
    item.gravity = -20;
    item.position.set(0.45, this.ground.y + 0.1, this.z);
    item.velocity.set(0, 1 + Math.random() * 2, side * (8 + Math.random() * 6));
  }
}
