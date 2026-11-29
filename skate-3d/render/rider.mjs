// The rider in the frame: loads rider v2, picks clips, applies the trick layer, renders the
// 96×96 sprite and tells the composite pass where it goes (whole game pixels).
import * as THREE from "three";

import { session } from "../app/session.mjs";
import { entryOf } from "../meta/unlocks.mjs";
import { chooseClip } from "../rider/clip-state.mjs";
import { ClipPlayer } from "../rider/clips.mjs";
import { loadRig, rig, setDeckColor } from "../rider/rig.mjs";
import {
  applyTrickLayer,
  leanAngle,
  trickPoseFor,
} from "../rider/trick-layer.mjs";
import { BlobShadow } from "./blob-shadow.mjs";
import { PIXELS_PER_UNIT, snapToGrid } from "./pixel-grid.mjs";
import { setTrailColor } from "./ride-particles.mjs";
import { ANCHOR_TEXEL, RiderSprite, SPRITE_TEXELS } from "./rider-sprite.mjs";
import { view } from "./scene.mjs";

export { rig };

const RAIL_SINK = 0.1;
const LEAN_RATE = 9;
export const riderView = {
  sprite: null,
  clips: null,
  anchor: new THREE.Object3D(),
  shadow: new BlobShadow(),
  visible: false,
};

export async function loadRider() {
  await loadRig();
  riderView.sprite = new RiderSprite();
  riderView.clips = new ClipPlayer(rig.root, rig.animations);
  riderView.clips.play("roll", 0);
  riderView.clips.refresh();
  // Invisible marker in the play scene: the world position the sprite stands on.
  view.scene.add(riderView.anchor);
}

// Board colour and wheel trail chosen in the boards dialog (looks only).
export function applyDeck() {
  const { deck, trail } = session.missions.choices;
  setDeckColor(entryOf("deck", deck).color);
  setTrailColor(entryOf("trail", trail).color);
}

export function animateSkater(dt, isIntro) {
  const { run, state } = session;
  const { clips, anchor, shadow } = riderView;
  if (!clips) return;
  riderView.visible = state !== "crashing" && state !== "over";
  anchor.position.set(
    0,
    isIntro ? 0 : snapToGrid(run.y - (run.rail ? RAIL_SINK : 0)),
    0,
  );
  shadow.update(run, !isIntro && riderView.visible);
  clips.play(chooseClip(run, state));
  const pose = trickPoseFor(run, state);
  applyTrickLayer(clips, pose, run, isIntro ? "intro" : state);
  rig.skater.rotation.x = THREE.MathUtils.damp(
    rig.skater.rotation.x,
    leanAngle(run, isIntro ? "intro" : state),
    LEAN_RATE,
    dt,
  );
  clips.update(dt);
}

// World point → game pixel (x from the left, y from the bottom) of the side camera.
export function toGamePixel(z, y) {
  const { lookTarget, viewWidth, viewHeight } = view;
  return [
    Math.round((lookTarget.z - z + viewWidth / 2) * PIXELS_PER_UNIT),
    Math.round((y - lookTarget.y + viewHeight / 2) * PIXELS_PER_UNIT),
  ];
}

// CSS pixel (from the top left) of a point `height` units above the rider's feet.
export function riderScreenPoint(height = 0) {
  const { grid } = view;
  if (!grid) return null;
  const { anchor } = riderView;
  const [x, y] = toGamePixel(anchor.position.z, anchor.position.y + height);
  const factor = grid.scale / (window.devicePixelRatio || 1);
  return { x: x * factor, y: (grid.gameHeight - y) * factor };
}

// Draws the sprite and returns what the composite pass needs for this frame.
export function renderRider(renderer) {
  const { sprite, anchor, shadow, visible } = riderView;
  if (!sprite) return { rider: null, shadow: null };
  if (visible) sprite.render(renderer, rig.scene);
  const [x, y] = toGamePixel(anchor.position.z, anchor.position.y);
  return {
    rider: {
      texture: sprite.target.texture,
      origin: [x - ANCHOR_TEXEL[0], y - ANCHOR_TEXEL[1]],
      size: SPRITE_TEXELS,
      visible,
    },
    shadow: shadow.rect(toGamePixel),
  };
}

// The rider scene for precompileShaders(): toon and skinning programs link before the first run.
export const riderScenes = () =>
  riderView.sprite ? [[rig.scene, riderView.sprite.camera]] : [];
