// Grind sparks, crash explosion (bursts, shockwave ring, particles) and the local light pulse;
// since phase 3 also dust, speed lines, board trail (render/ride-particles.mjs) and the blinking
// rail end (render/rail-end-marker.mjs). Particles and sprites live in the overlay scene.
import * as THREE from "three";

import {
  CRASH_DURATION,
  BURST_LIFETIME,
  crashSequence,
  explosionFrame,
} from "./crash-sequence.mjs";
import { ParticlePool } from "./render/particle-pool.mjs";
import { RailEndMarker } from "./render/rail-end-marker.mjs";
import { RideParticles } from "./render/ride-particles.mjs";
import { GroundSplash } from "./render/ground-splash.mjs";

export { CRASH_DURATION, explosionFrame } from "./crash-sequence.mjs";

const POOL_SIZE = 260;
const BURST_COLORS = Object.freeze({
  core: "#fff3aa",
  hot: "#ffd050",
  warm: "#ff902e",
  rim: "#ba4828",
  smoke: "#344138",
  ash: "#606444",
});

function burstColor(frame, ratio) {
  if (frame > 5) return ratio > 0.65 ? BURST_COLORS.smoke : BURST_COLORS.ash;
  if (ratio < 0.35) return BURST_COLORS.core;
  if (ratio < 0.65) return BURST_COLORS.hot;
  return ratio < 0.84 ? BURST_COLORS.warm : BURST_COLORS.rim;
}

function burstAtlas() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 32;
  const context = canvas.getContext("2d");
  for (let frame = 0; frame < 8; frame++) {
    const radius = frame < 3 ? 3 + frame * 4 : 13;
    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 32; x++) {
        const dx = x - 16;
        const dy = y - 16;
        const distance =
          Math.hypot(dx, dy) + Math.sin(Math.atan2(dy, dx) * 7 + frame) * 1.6;
        if (
          distance > radius ||
          (frame > 5 && (x * 7 + y * 11) % 8 < frame - 4)
        )
          continue;
        context.fillStyle = burstColor(frame, distance / radius);
        context.fillRect(frame * 32 + x, y, 1, 1);
      }
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.magFilter = map.minFilter = THREE.NearestFilter;
  map.generateMipmaps = false;
  map.colorSpace = THREE.SRGBColorSpace;
  map.repeat.set(1 / 8, 1);
  return map;
}

export class PixelEffects {
  constructor(overlay, lightScene, reducedMotion = false) {
    this.reducedMotion = reducedMotion;
    this.clock = 0;
    this.emitBudget = 0;
    this.origin = new THREE.Vector3();
    this.emitter = new THREE.Vector3();
    this.pool = new ParticlePool(overlay, POOL_SIZE);
    this.ride = new RideParticles(this.pool, reducedMotion);
    this.railEnd = new RailEndMarker(overlay, reducedMotion);
    this.splash = new GroundSplash(this.pool);
    const atlas = burstAtlas();
    // All bursts are built; with reduced motion only the first fires (switchable at runtime).
    this.bursts = crashSequence(false).map((spec) => {
      const map = atlas.clone();
      map.needsUpdate = true;
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map,
          depthTest: false,
          depthWrite: false,
          transparent: true,
          fog: false,
        }),
      );
      sprite.visible = false;
      sprite.renderOrder = 5;
      overlay.add(sprite);
      return { spec, sprite, fired: false };
    });
    this.ring = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 1, 20),
      new THREE.MeshBasicMaterial({
        color: "#ffd083",
        transparent: true,
        opacity: 0,
        depthTest: false,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false,
      }),
    );
    this.ring.rotation.y = Math.PI / 2;
    this.ring.visible = false;
    this.ring.renderOrder = 4;
    overlay.add(this.ring);
    this.light = new THREE.PointLight("#ffac40", 0, 19, 2);
    lightScene.add(this.light);
    this.reset();
  }

  reset() {
    this.pool.reset();
    this.ride.reset();
    this.railEnd.hide();
    this.splash.reset();
    for (const burst of this.bursts) {
      burst.fired = false;
      burst.sprite.visible = false;
      burst.sprite.material.opacity = 0;
    }
    this.crashAge = null;
    this.burstCount = 0;
    this.emitBudget = 0;
    this.light.intensity = 0;
    this.ring.visible = false;
  }

  emit(origin, explosion = false, index = 0) {
    const item = this.pool.spawn();
    if (!item) return;
    item.smoke = explosion && index % 4 === 0;
    // Explosion particles fade within the 0.9 s crash (spec 3.7).
    item.total = item.life = explosion
      ? 0.35 + Math.random() * 0.45
      : 0.13 + Math.random() * 0.24;
    item.size = explosion
      ? (item.smoke ? 0.25 : 0.14) + Math.random() * 0.2
      : 0.045 + Math.random() * 0.065;
    item.position.copy(origin);
    item.rotation.set(0, 0, 0);
    item.color = item.smoke
      ? 0
      : Math.floor(Math.random() * (explosion ? 4 : 3));
    if (explosion) {
      const angle = index * 2.39996;
      const force =
        (3 + Math.random() * 8) *
        (this.reducedMotion ? 0.6 : 1) *
        (item.smoke ? 0.5 : 1);
      item.velocity.set(
        (Math.random() - 0.5) * 2,
        Math.sin(angle) * force + 2.4,
        Math.cos(angle) * force,
      );
      return;
    }
    item.velocity.set(
      (Math.random() - 0.2) * 0.7,
      0.5 + Math.random() * 2.4,
      4 + Math.random() * 7,
    );
  }

  fire(burst) {
    burst.fired = true;
    this.burstCount++;
    const { spec, sprite } = burst;
    sprite.position.copy(this.origin).add(this.emitter.set(0, spec.y, spec.z));
    const count = this.reducedMotion
      ? Math.ceil(spec.particles * 0.55)
      : spec.particles;
    for (let index = 0; index < count; index++)
      this.emit(sprite.position, true, index);
    sprite.visible = true;
  }

  // Landing dust at the feet (platforms only; rails have their sparks).
  landing(y, perfect = false) {
    this.ride.dust(y, perfect);
  }

  activeBursts() {
    return this.bursts.slice(0, crashSequence(this.reducedMotion).length);
  }

  // Reduced motion switched in the settings (render/motion.mjs).
  setReducedMotion(value) {
    this.reducedMotion = value;
    this.ride.reducedMotion = value;
    this.railEnd.reducedMotion = value;
  }

  crash(y, z) {
    this.reset();
    this.crashAge = 0;
    this.origin.set(0.2, y + 1.2, z);
    this.light.position.copy(this.origin);
    this.light.intensity = this.reducedMotion ? 4 : 38;
    this.ring.position.copy(this.origin);
    this.ring.visible = !this.reducedMotion;
    this.updateBursts();
  }

  // A fall ends on the ground of the world: river, wet street or sand (render/ground-splash.mjs);
  // call right after crash().
  splashGround(world = 0, z = 0) {
    this.splash.start(z, this.reducedMotion, world);
  }

  updateBursts() {
    for (const burst of this.activeBursts()) {
      const age = this.crashAge - burst.spec.delay;
      if (age < 0) continue;
      if (!burst.fired) this.fire(burst);
      burst.sprite.material.map.offset.x = explosionFrame(age) / 8;
      burst.sprite.material.opacity = Math.max(
        0,
        Math.min(1, (BURST_LIFETIME - age) * 4),
      );
      burst.sprite.visible = age < BURST_LIFETIME;
      const size =
        burst.spec.size *
        (this.reducedMotion ? 0.8 : 1) *
        (1 + Math.min(age, 0.6) * 0.22);
      burst.sprite.scale.set(size, size, 1);
    }
    this.ring.visible = !this.reducedMotion && this.crashAge < 0.85;
    this.ring.scale.setScalar(1.5 + this.crashAge * 10);
    this.ring.material.opacity = Math.max(0, 0.36 * (1 - this.crashAge / 0.85));
  }

  // camera: { z, y, width, height } of this frame (speed lines cover the view).
  update(dt, run, playing, paused = false, camera = null) {
    if (paused) return;
    if (camera) this.ride.update(dt, run, camera, playing);
    this.railEnd.update(run, this.clock, playing);
    if (this.crashAge !== null) {
      this.crashAge = Math.min(CRASH_DURATION, this.crashAge + dt);
      this.updateBursts();
      this.splash.update(dt);
    }
    if (playing && run.rail) {
      this.emitBudget += dt * (90 + run.speed * 2);
      const origin = this.emitter.set(0.35, run.y + 0.06, 0.65);
      while (this.emitBudget >= 1) {
        this.emit(origin);
        this.emitBudget--;
      }
      this.light.position.copy(origin);
      this.light.intensity =
        2 + (this.reducedMotion ? 0 : Math.sin(this.clock * 18) * 0.3);
    } else {
      this.light.intensity *= Math.exp(-dt * (this.crashAge === null ? 14 : 4));
    }
    this.clock += dt;
    const stretch = this.crashAge === null;
    for (const item of this.pool.items)
      item.stretch = !item.smoke && !item.tint && stretch;
    this.pool.update(
      dt,
      playing ? run.speed : 0,
      this.crashAge >= CRASH_DURATION,
    );
  }

  get activeCount() {
    return this.pool.activeCount;
  }

  get visibleBursts() {
    return this.bursts.filter((burst) => burst.sprite.visible).length;
  }
}
