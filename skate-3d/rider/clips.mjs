// Plays the baked clips of rider v2 with an AnimationMixer in 12 steps per second (spec 7.5):
// cross-fades between base clips, one-shots that hold their last pose, and additive layers whose
// weights the trick layer sets (tuck, reach, spread, legs).
import * as THREE from "three";

import { LAYERS, ONE_SHOTS, STEP } from "./clip-state.mjs";

const FADE_SECONDS = 2 * STEP;
const LAYER_REFERENCE = "air";

export class ClipPlayer {
  constructor(root, animations) {
    this.mixer = new THREE.AnimationMixer(root);
    this.clips = new Map(animations.map((clip) => [clip.name, clip]));
    this.actions = new Map();
    this.layers = new Map();
    this.current = null;
    this.name = "";
    this.pending = 0;
    const reference = this.clips.get(LAYER_REFERENCE);
    for (const name of LAYERS) {
      const clip = this.clips.get(name);
      if (!clip || !reference) continue;
      THREE.AnimationUtils.makeClipAdditive(clip, 0, reference);
      const action = this.mixer.clipAction(clip);
      action.blendMode = THREE.AdditiveAnimationBlendMode;
      action.setEffectiveWeight(0);
      action.play();
      this.layers.set(name, action);
    }
  }

  action(name) {
    if (!this.actions.has(name)) {
      const action = this.mixer.clipAction(this.clips.get(name));
      if (ONE_SHOTS.includes(name)) {
        action.setLoop(THREE.LoopOnce, 1);
        action.clampWhenFinished = true;
      }
      this.actions.set(name, action);
    }
    return this.actions.get(name);
  }

  has(name) {
    return this.clips.has(name);
  }

  // Switches to a clip; a running clip of the same name keeps its time.
  play(name, fade = FADE_SECONDS) {
    if (name === this.name || !this.has(name)) return;
    const next = this.action(name);
    next.reset();
    next.setEffectiveWeight(1);
    next.play();
    if (this.current && fade > 0) this.current.crossFadeTo(next, fade, false);
    else if (this.current) this.current.stop();
    this.current = next;
    this.name = name;
  }

  setLayer(name, weight) {
    this.layers.get(name)?.setEffectiveWeight(Math.max(0, Math.min(1, weight)));
  }

  // Advances in whole steps of 1/12 s; returns true when the pose changed this frame.
  update(dt) {
    this.pending += dt;
    const steps = Math.floor(this.pending / STEP + 1e-6);
    if (steps < 1) return false;
    this.pending -= steps * STEP;
    this.mixer.update(steps * STEP);
    return true;
  }

  // Applies the current weights at once (used after a reset and for still poses).
  refresh() {
    this.mixer.update(0);
  }

  // Jumps straight into a clip at a given time (likeness sheet, captures).
  pose(name, time = 0) {
    for (const action of this.actions.values()) action.stop();
    this.current = null;
    this.name = "";
    this.play(name, 0);
    this.current.time = time;
    this.mixer.update(0);
  }
}
