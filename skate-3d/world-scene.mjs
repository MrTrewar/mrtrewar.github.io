// The three worlds (spec 6): each draws its backdrop into its own group of the backdrop scene,
// its play layer into `options.play` and its edges into `options.overlay`. Only the active
// world is visible; the stage picks it (app/gate-flow.mjs switches at the gate). Phase 5 part 2:
// Neon District and Pharaoh Dunes are drawn like the jungle (render/worlds/), the old
// placeholder scenes and their per-surface groups are gone.
import * as THREE from "three";

import { DunesScene } from "./render/worlds/dunes.mjs";
import { JungleScene } from "./render/worlds/jungle.mjs";
import { NeonScene } from "./render/worlds/neon.mjs";
import { WORLDS } from "./worlds.mjs";

const SCENES = Object.freeze([JungleScene, NeonScene, DunesScene]);

export class WorldScene {
  constructor(backdrop, options = {}) {
    this.index = -1;
    this.worlds = SCENES.map((World, index) => {
      const root = new THREE.Group();
      root.name = WORLDS[index].id;
      root.visible = false;
      backdrop.add(root);
      return { root, scene: new World(root, options) };
    });
    this.setLevel(0);
  }

  setLevel(index) {
    if (index === this.index) return false;
    this.index = index;
    this.worlds.forEach((world, worldIndex) => {
      world.root.visible = worldIndex === index;
      world.scene.setVisible(worldIndex === index);
    });
    return true;
  }

  get active() {
    return this.worlds[this.index].scene;
  }

  update(distance, time, camera = { z: 0, y: 0, width: 40, height: 24 }) {
    this.active.update(distance, time, camera);
  }

  syncSurfaces(entities, scroll, time = 0) {
    const active = this.active;
    for (const world of this.worlds)
      if (world.scene !== active) world.scene.clearSurfaces();
    active.syncSurfaces(entities, scroll, time);
  }

  releaseSurfaces() {
    for (const world of this.worlds) world.scene.clearSurfaces();
  }

  get surfaceRecords() {
    return this.active.surfaceRecords.map((record) => ({ ...record, level: this.index }));
  }

  get diagnostics() {
    return {
      id: WORLDS[this.index].id,
      visibleWorlds: this.worlds.filter((world) => world.root.visible).length,
      ...this.active.landmarks,
    };
  }
}
