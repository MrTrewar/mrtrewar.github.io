// A world drawn from parts (phase 5 part 2): LayeredBackdrop in the backdrop scene, the play
// layer (PlaySurfaces with the world's style) in the play scene, edges and weather in the
// overlay. Implements the world interface used by WorldScene, like JungleScene.
//   definition: { content (layered-backdrop.mjs), edges ({ top, bottom, period }), style
//                 (play-surfaces.mjs), landmarks, extras(scene) → [{ update(distance, time,
//                 camera) }] for moving pieces (train, rain, sand plumes) }
import * as THREE from "three";

import { SWAY_UNITS } from "../sway-material.mjs";
import { EdgeForeground } from "./edge-foreground.mjs";
import { LayeredBackdrop } from "./layered-backdrop.mjs";
import { PlaySurfaces } from "./play-surfaces.mjs";

export class LayeredWorld {
  constructor(root, { play, overlay, reducedMotion = false, farPlane = true }, definition) {
    this.root = root;
    this.reducedMotion = reducedMotion;
    this.backdrop = new LayeredBackdrop(root, definition.content, { reducedMotion, farPlane });
    this.playGroup = new THREE.Group();
    this.overlayGroup = new THREE.Group();
    play.add(this.playGroup);
    overlay.add(this.overlayGroup);
    this.surfaces = new PlaySurfaces(this.playGroup, definition.style);
    this.edges = new EdgeForeground(this.overlayGroup, definition.edges, { reducedMotion });
    this.extras = definition.extras?.(this) ?? [];
    this.landmarks = definition.landmarks;
    this.usesSky = true;
  }

  // Reduced motion switched at runtime (render/motion.mjs).
  setReducedMotion(value) {
    this.reducedMotion = value;
    this.backdrop.reducedMotion = value;
    for (const material of [this.backdrop.material, this.edges.material])
      material.userData.uniforms.swayAmount.value = value ? 0 : SWAY_UNITS;
    for (const extra of this.extras) extra.setReducedMotion?.(value);
  }

  setVisible(visible) {
    this.playGroup.visible = visible;
    this.overlayGroup.visible = visible;
  }

  update(distance, time, camera) {
    this.backdrop.update(distance, time, camera);
    this.edges.update(distance, time, camera);
    for (const extra of this.extras) extra.update(distance, time, camera);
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
