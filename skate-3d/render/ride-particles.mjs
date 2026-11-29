// Juice from the shared particle pool (spec 6.4): dust on landing, speed lines from Fire, a board
// trail in the deck colour from Flow. Reduced motion drops the speed lines and thins the dust.
// World frame of the side camera: the rider stands at z = 0, the course ahead is -z.
import * as THREE from "three";

import { rig } from "../rider/rig.mjs";

const DUST_TINTS = ["#f4ecc8", "#d8c896", "#9fa47e"].map(
  (hex) => new THREE.Color(hex),
);
const LINE_TINT = new THREE.Color("#e4f0c6");
const FALLBACK_DECK = new THREE.Color("#f88b22");
// Own colour of the wheel trail (meta/unlocks.mjs); null: the trail follows the board colour.
const trail = { tint: null };

export function setTrailColor(color) {
  trail.tint = color ? new THREE.Color(color) : null;
}
const FIRE = 2;
const FLOW = 1;

export const RIDE_PARTICLES = Object.freeze({
  dust: 12,
  dustPerfect: 18,
  dustReduced: 6,
  linesPerSecond: 42,
  trailPerSecond: 50,
  // Lines keep out of a band around the rider's body (from the feet up).
  riderBand: Object.freeze([-0.6, 4.2]),
});

const between = (low, high) => low + Math.random() * (high - low);

export class RideParticles {
  constructor(pool, reducedMotion = false) {
    this.pool = pool;
    this.reducedMotion = reducedMotion;
    this.lineBudget = 0;
    this.trailBudget = 0;
  }

  reset() {
    this.lineBudget = 0;
    this.trailBudget = 0;
  }

  // A puff of dust at the feet; a perfect landing kicks up more.
  dust(y, perfect = false) {
    const count = this.reducedMotion
      ? RIDE_PARTICLES.dustReduced
      : perfect
        ? RIDE_PARTICLES.dustPerfect
        : RIDE_PARTICLES.dust;
    for (let index = 0; index < count; index++) {
      const item = this.pool.spawn();
      if (!item) return;
      const back = index % 3 !== 0;
      item.total = item.life = between(0.28, 0.5);
      item.size = between(0.16, 0.28) * (perfect ? 1.2 : 1);
      item.tint = DUST_TINTS[index % DUST_TINTS.length];
      item.gravity = -6;
      item.drag = 3;
      item.position.set(0.3, y + 0.08, between(-0.3, 0.6));
      item.velocity.set(
        0,
        between(1, 3),
        back ? between(1.5, 4.5) : -between(0.5, 2),
      );
    }
  }

  // camera: { z, y, width, height } of the current frame.
  speedLine(run, camera) {
    const item = this.pool.spawn();
    if (!item) return;
    const y = camera.y + between(-0.45, 0.45) * camera.height;
    const [low, high] = RIDE_PARTICLES.riderBand;
    const inRiderBand = y > run.y + low && y < run.y + high;
    const z = camera.z + between(-0.5, 0.5) * camera.width;
    item.total = item.life = between(0.18, 0.3);
    item.size = 0.125;
    item.length = between(2, 5);
    item.tint = LINE_TINT;
    item.gravity = 0;
    // Lines that would cross the rider move above the band instead.
    item.position.set(1, inRiderBand ? run.y + high + between(0, 2) : y, z);
    item.velocity.set(0, 0, run.speed * 0.9);
  }

  trailPiece(run) {
    const item = this.pool.spawn();
    if (!item) return;
    item.total = item.life = 0.22;
    item.size = 0.1;
    item.length = 0.45;
    item.tint = trail.tint || rig.deckMaterial?.color || FALLBACK_DECK;
    item.gravity = 0;
    item.position.set(0.4, run.y + 0.1, 1.1);
    item.velocity.set(0, 0, 0);
  }

  update(dt, run, camera, playing) {
    if (!playing || !run) return this.reset();
    const fire = run.flowStage >= FIRE && !this.reducedMotion;
    this.lineBudget = fire
      ? this.lineBudget + dt * RIDE_PARTICLES.linesPerSecond
      : 0;
    while (this.lineBudget >= 1) {
      this.speedLine(run, camera);
      this.lineBudget--;
    }
    const rolling =
      run.flowStage >= FLOW && run.support !== null && run.rail === null;
    this.trailBudget = rolling
      ? this.trailBudget + dt * RIDE_PARTICLES.trailPerSecond
      : 0;
    while (this.trailBudget >= 1) {
      this.trailPiece(run);
      this.trailBudget--;
    }
  }
}
