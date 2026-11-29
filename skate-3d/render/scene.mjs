// Renderer, pixel grid, side camera, the three scenes (backdrop, play, overlay) and lights.
import * as THREE from "three";

import { $ } from "../app/dom.mjs";
import { farPlaneFromQuery } from "../app/query-options.mjs";
import { session } from "../app/session.mjs";
import { settings } from "../app/settings.mjs";
import { PixelEffects } from "../pixel-effects.mjs";
import {
  cruiseTempo,
  displayOffset,
  followHeight,
  restingHeight,
  riderAnchor,
  sideCameraCenter,
} from "../side-camera.mjs";
import { WORLDS } from "../worlds.mjs";
import { cameraReserve, introRiderShare, playField } from "../ui/layout.mjs";
import { WorldScene } from "../world-scene.mjs";
import { DUNES, JUNGLE, NEON } from "./palettes.mjs";
import {
  PIXELS_PER_UNIT,
  chooseGrid,
  scrollRemainder,
  snapToGrid,
} from "./pixel-grid.mjs";
import { CourseProps } from "./course-props.mjs";
import { PostPass } from "./post-pass.mjs";
import { skyTexture } from "./sky.mjs";

const NEAR = 0.1;
const FAR = 160;
const CAMERA_DISTANCE = 32;
const FOLLOW_RATE = 6;
// Rider height (model 1.92 × scale 1.65) plus one unit of headroom. Low views (844×390 at ratio 1
// shows 12 units) lift the camera just enough to keep a jump from a rail in the frame.
const RIDER_HEADROOM = 1.92 * 1.65 + 1;
// Short landscape views (844×390 shows about 12 units) set the ground lower, so the standing rider's
// head is not behind the translucent score panel (gate B, round 4; the camera is redone in phase 3).
const SHORT_VIEW = 14;
const SHORT_VIEW_DROP = 0.75;
const MAX_SHORT_VIEW_DROP = 1.4;

export const view = {
  renderer: null,
  backdrop: null,
  scene: null,
  overlay: null,
  camera: null,
  post: null,
  world: null,
  effects: null,
  grid: null,
  skies: [],
  skyColor: new THREE.Color("#426d63"),
  viewWidth: 40,
  viewHeight: 24,
  cameraZ: 0,
  // The rider's offset from his resting point as drawn (sim/frame.mjs, side-camera.mjs).
  drift: 0,
  cameraY: 0,
  // Camera height for a ride on the ground (y = 0): the overlay edges sink below it (edge-parallax.mjs).
  restY: 0,
  // Height the camera follows the rising angel after a crash (spec 16.2).
  rise: 0,
  // Units at the top kept free of the rider for the display band (phase 4, spec 10).
  topReserve: 0,
  lights: [],
  lookTarget: new THREE.Vector3(),
};

// Shadow maps are gone (spec 6.3): the rider and the older worlds keep plain directional light.
function lightRig(scene) {
  const hemi = new THREE.HemisphereLight("#e8edc7", "#263e34", 2.1);
  const fill = new THREE.DirectionalLight("#fff0d0", 1.5);
  const sun = new THREE.DirectionalLight("#ffe2a0", 3.1);
  fill.position.set(20, 7, 5);
  sun.position.set(10, 24, -18);
  scene.add(hemi, fill, sun, sun.target);
  return { hemi, fill, sun };
}

export const cameraState = () => ({
  z: view.lookTarget.z,
  y: view.lookTarget.y,
  width: view.viewWidth,
  height: view.viewHeight,
  restY: view.restY,
});

export function resizeScene() {
  const grid = chooseGrid({
    cssWidth: playField().width,
    cssHeight: playField().height,
    devicePixelRatio: window.devicePixelRatio || 1,
  });
  const ratio = window.devicePixelRatio || 1;
  view.grid = grid;
  view.renderer.setPixelRatio(1);
  // The canvas has device resolution, so the play layer can move by device pixels (phase 2);
  // every layer is still drawn at game resolution and composed per game pixel.
  view.renderer.setSize(
    grid.gameWidth * grid.scale,
    grid.gameHeight * grid.scale,
    false,
  );
  const canvas = view.renderer.domElement;
  canvas.style.width = `${(grid.gameWidth * grid.scale) / ratio}px`;
  canvas.style.height = `${(grid.gameHeight * grid.scale) / ratio}px`;
  view.post.setSize(grid.gameWidth, grid.gameHeight, grid.scale);
  view.viewWidth = grid.unitsWide;
  view.viewHeight = grid.unitsHigh;
  view.topReserve = (cameraReserve() * ratio) / grid.scale / PIXELS_PER_UNIT;
  // One banded sky per world (spec 6.2), at game resolution.
  for (const sky of view.skies) sky.dispose();
  view.skies = [JUNGLE, NEON, DUNES].map((palette) =>
    skyTexture(palette.sky, grid.gameWidth, grid.gameHeight),
  );
  updateCamera(0, true);
  updatePalette(0, true);
}

// Horizontal: look-ahead by tempo plus the rider's offset in the frame (side-camera.mjs). Vertical: eases to the resting height of the
// last landing and snaps onto it; only a rider about to leave the top edge pulls it up directly.
export function updateCamera(dt, snap = false) {
  const { camera, lookTarget, viewWidth, viewHeight } = view;
  camera.left = -viewWidth / 2;
  camera.right = viewWidth / 2;
  camera.top = viewHeight / 2;
  camera.bottom = -viewHeight / 2;
  const intro = session.state === "intro";
  const anchor = riderAnchor(cruiseTempo(session.run));
  const targetZ = intro
    ? viewWidth * (introRiderShare() - 0.5)
    : sideCameraCenter(viewWidth, anchor);
  // Only the resting point is eased; the offset is the rider's own movement and is drawn as the
  // simulation has it (easing it would delay every A/D press).
  view.cameraZ = snap
    ? targetZ
    : THREE.MathUtils.damp(view.cameraZ, targetZ, FOLLOW_RATE, dt);
  view.drift = intro
    ? 0
    : displayOffset(session.run?.offset ?? 0, viewWidth, anchor);
  const shortViewDrop = THREE.MathUtils.clamp(
    (SHORT_VIEW - viewHeight) * SHORT_VIEW_DROP,
    0,
    MAX_SHORT_VIEW_DROP,
  );
  const restingY = restingHeight(
    intro ? 0 : session.run?.lastSurfaceY || 0,
    shortViewDrop,
  );
  view.cameraY = followHeight(view.cameraY, restingY, dt, snap || intro);
  const riderTop = intro ? 0 : (session.run?.y || 0) + RIDER_HEADROOM;
  const headroom = view.topReserve - viewHeight / 2;
  const centerY = Math.max(view.cameraY, riderTop + headroom) + view.rise;
  view.restY = snapToGrid(
    Math.max(
      restingHeight(0, shortViewDrop),
      (intro ? 0 : RIDER_HEADROOM) + headroom,
    ),
  );
  const shake =
    session.kick > 0 && !settings.reducedMotion
      ? Math.sin(session.visualTime * 65) * session.kick
      : 0;
  session.kick = Math.max(0, session.kick - dt * 0.55);
  lookTarget.set(
    0,
    snapToGrid(centerY + shake),
    snapToGrid(view.cameraZ + view.drift),
  );
  camera.position.set(CAMERA_DISTANCE, lookTarget.y, lookTarget.z);
  camera.lookAt(lookTarget);
  camera.updateProjectionMatrix();
}

export function buildScene() {
  const renderer = new THREE.WebGLRenderer({
    canvas: $("world"),
    antialias: false,
    powerPreference: "high-performance",
  });
  renderer.shadowMap.enabled = false;
  renderer.info.autoReset = false;
  renderer.toneMapping = THREE.NoToneMapping;
  const fog = new THREE.Fog("#426d63", 34, 100);
  const backdrop = new THREE.Scene();
  const play = new THREE.Scene();
  const overlay = new THREE.Scene();
  backdrop.fog = fog;
  play.fog = fog;
  backdrop.background = view.skyColor;
  Object.assign(view, { renderer, backdrop, scene: play, overlay });
  view.camera = new THREE.OrthographicCamera(-14, 14, 9, -9, NEAR, FAR);
  view.post = new PostPass({ near: NEAR, far: FAR });
  view.lights = [lightRig(play), lightRig(backdrop)];
  view.world = new WorldScene(backdrop, {
    play,
    overlay,
    reducedMotion: settings.reducedMotion,
    farPlane: farPlaneFromQuery(location.search),
  });
  view.props = new CourseProps(play);
  view.effects = new PixelEffects(overlay, play, settings.reducedMotion);
  resizeScene();
}

export function updatePalette(dt, snap = false) {
  const { backdrop } = view;
  const level = WORLDS[view.world.index];
  const blend = snap ? 1 : 1 - Math.exp(-dt * 2.5);
  view.skyColor.lerp(new THREE.Color(level.sky), blend);
  backdrop.background = view.world.active.usesSky
    ? view.skies[view.world.index]
    : view.skyColor;
  backdrop.fog.color.copy(view.skyColor);
  backdrop.fog.near = THREE.MathUtils.lerp(
    backdrop.fog.near,
    level.fogNear,
    blend,
  );
  backdrop.fog.far = THREE.MathUtils.lerp(
    backdrop.fog.far,
    level.fogFar,
    blend,
  );
  for (const { sun, fill, hemi } of view.lights) {
    const lights = [
      [sun, level.sun, level.sunPower],
      [fill, level.fill, level.fillPower],
      [hemi, level.hemi, level.hemiPower],
    ];
    for (const [light, color, power] of lights) {
      light.color.lerp(new THREE.Color(color), blend);
      light.intensity = THREE.MathUtils.lerp(light.intensity, power, blend);
    }
    hemi.groundColor.lerp(new THREE.Color(level.ground), blend);
  }
}

// One frame takes several render() calls (rider sprite, backdrop, play, overlay, composite); the
// counters are reset once per frame so renderer.info covers the whole frame. drawRider renders the
// sprite and returns its placement and the landing shadow for the composite pass.
export function renderFrame(drawRider = () => ({})) {
  view.renderer.info.reset();
  view.post.setFrame({
    // Surfaces sit at the snapped scroll, the camera at the snapped centre; the play layer moves
    // by what both roundings left out, so the world glides while the rider moves in the frame.
    shift:
      scrollRemainder(session.run?.distance) -
      scrollRemainder(view.cameraZ + view.drift),
    ...drawRider(view.renderer),
  });
  view.post.render(view.renderer, {
    backdrop: view.backdrop,
    play: view.scene,
    overlay: view.overlay,
    camera: view.camera,
  });
}

// Links every shader program up front, including later worlds and crash effects, so nothing
// compiles mid-run (spec section 7). Programs depend on the render target: every layer and the
// rider sprite draw into half-float targets, only the composite quad draws to the canvas.
// extraScenes: [scene, camera] pairs drawn into a layer target as well (the rider).
export function precompileShaders(extraScenes = []) {
  const hidden = [];
  const scenes = [view.backdrop, view.scene, view.overlay];
  for (const scene of [...scenes, ...extraScenes.map(([extra]) => extra)]) {
    scene.traverse((object) => {
      if (object.visible) return;
      hidden.push(object);
      object.visible = true;
    });
  }
  const { renderer, camera, post } = view;
  renderer.setRenderTarget(post.target);
  renderer.compile(view.backdrop, camera);
  renderer.compile(view.scene, camera);
  renderer.compile(view.overlay, camera);
  for (const [scene, sceneCamera] of extraScenes)
    renderer.compile(scene, sceneCamera);
  renderer.setRenderTarget(post.frozen);
  renderer.compile(post.scene, post.camera);
  renderer.setRenderTarget(null);
  renderer.compile(post.scene, post.camera);
  for (const object of hidden) object.visible = false;
}
