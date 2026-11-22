// Water crash of the jungle (spec 3.7 per ground, phase 5): a fall ends in the river, so shortly
// after the explosion a fountain of droplets rises from the water line under the rider. Shares
// the particle pool of pixel-effects.mjs (killed with the crash after 0.9 s).
import * as THREE from "three";

import { JUNGLE } from "./palettes.mjs";

export const SPLASH = Object.freeze({
  delay: 0.08,
  waterY: -8.4,
  drops: 40,
  reducedDrops: 10,
  gravity: -26,
  foam: 6,
});
const TINTS = [JUNGLE.water[0], "#ffffff", JUNGLE.mist].map((hex) => new THREE.Color(hex));

export class WaterSplash {
  constructor(pool) {
    this.pool = pool;
    this.reset();
  }

  reset() {
    this.pending = null;
  }

  start(z, reducedMotion) {
    this.pending = SPLASH.delay;
    this.z = z;
    this.drops = reducedMotion ? SPLASH.reducedDrops : SPLASH.drops;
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
    for (let index = 0; index < SPLASH.foam; index++) this.foam(index);
  }

  // Flat white foam streaks on the water line, wider than the explosion above them.
  foam(index) {
    const item = this.pool.spawn();
    if (!item) return;
    const spread = (index / (SPLASH.foam - 1) - 0.5) * 2;
    item.tint = TINTS[1];
    item.total = item.life = 0.7;
    item.size = 0.14;
    item.length = 1.6;
    item.gravity = 0;
    item.position.set(0.5, SPLASH.waterY - 0.1, this.z + spread * 5);
    item.velocity.set(0, 0, spread * 2.5);
  }

  drop(index) {
    const item = this.pool.spawn();
    if (!item) return;
    const spread = (index / this.drops - 0.5) * 2;
    item.tint = TINTS[index % TINTS.length];
    item.total = item.life = 0.45 + Math.random() * 0.3;
    item.size = 0.16 + Math.random() * 0.16;
    item.gravity = SPLASH.gravity;
    item.position.set(0.4, SPLASH.waterY, this.z + spread * 2.5);
    item.rotation.set(0, 0, 0);
    item.velocity.set(
      (Math.random() - 0.5) * 2,
      6 + Math.random() * 8 * (1 - Math.abs(spread) * 0.5),
      spread * 6 + (Math.random() - 0.5) * 2,
    );
  }
}
