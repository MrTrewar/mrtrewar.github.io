// Jungle Ruins (morning): backdrop in the backdrop scene, decks in the play scene,
// fronds and mist in the overlay. Implements the world interface used by WorldScene.
import * as THREE from "three";

import { JungleBackdrop } from "./jungle-backdrop.mjs";
import { JungleForeground } from "./jungle-foreground.mjs";
import { JungleSurfaces } from "./jungle-surfaces.mjs";

export class JungleScene {
  constructor(root, { play, overlay, reducedMotion = false, farPlane = true }) {
    this.backdrop = new JungleBackdrop(root, { reducedMotion, farPlane });
    this.playGroup = new THREE.Group();
    this.overlayGroup = new THREE.Group();
    play.add(this.playGroup);
    overlay.add(this.overlayGroup);
    this.surfaces = new JungleSurfaces(this.playGroup);
    this.foreground = new JungleForeground(this.overlayGroup, {
      reducedMotion,
    });
    this.landmarks = { ruins: true, river: true };
    this.usesSky = true;
  }

  setVisible(visible) {
    this.playGroup.visible = visible;
    this.overlayGroup.visible = visible;
  }

  update(distance, time, camera) {
    this.backdrop.update(distance, time, camera);
    this.foreground.update(distance, time, camera);
  }

  syncSurfaces(entities, scroll, time) {
    this.surfaces.sync(entities, scroll, time);
  }

  clearSurfaces() {
    this.surfaces.clear();
  }

  get surfaceRecords() {
    return this.surfaces.records;
  }
}
