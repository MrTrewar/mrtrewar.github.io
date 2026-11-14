// Renderer, orthographic side camera, lights and the per-world palette.
import * as THREE from "three";

import { $, prefersReducedMotion } from "../app/dom.mjs";
import { session } from "../app/session.mjs";
import { PixelEffects } from "../pixel-effects.mjs";
import { sideCameraCenter, sideCameraWidth } from "../side-camera.mjs";
import { BIOMES, PHYSICS } from "../simulation.mjs";
import { WorldScene } from "../world-scene.mjs";

export const view = {
  renderer: null,
  scene: null,
  camera: null,
  world: null,
  effects: null,
  viewWidth: 28,
  sunLight: null,
  fillLight: null,
  hemiLight: null,
  lookTarget: new THREE.Vector3(),
};

export function resizeScene() {
  const factor =
    innerWidth < 600 ? 1 : Math.max(2, Math.floor(innerWidth / 720));
  view.renderer.setPixelRatio(1);
  view.renderer.setSize(
    Math.ceil(innerWidth / factor),
    Math.ceil(innerHeight / factor),
    false,
  );
  updateCamera(0, true);
}

export function updateCamera(dt, snap = false) {
  const { camera, renderer, lookTarget } = view;
  const aspect = innerWidth / innerHeight;
  const target = sideCameraWidth(
    aspect,
    session.run?.speed || PHYSICS.baseSpeed,
  );
  view.viewWidth = snap
    ? target
    : THREE.MathUtils.damp(view.viewWidth, target, 2, dt);
  camera.left = -view.viewWidth / 2;
  camera.right = view.viewWidth / 2;
  camera.top = view.viewWidth / aspect / 2;
  camera.bottom = -camera.top;
  const pixel = view.viewWidth / renderer.domElement.width;
  const centerZ =
    session.state === "intro"
      ? view.viewWidth * 0.18
      : sideCameraCenter(view.viewWidth);
  const centerY = 1.1 + (session.run?.lastSurfaceY || 0) * 0.45;
  lookTarget.set(
    0,
    Math.round(centerY / pixel) * pixel,
    Math.round(centerZ / pixel) * pixel,
  );
  camera.position.set(32, lookTarget.y + 5.2, lookTarget.z);
  if (session.kick > 0 && !prefersReducedMotion)
    camera.position.y += Math.sin(session.visualTime * 65) * session.kick;
  session.kick = Math.max(0, session.kick - dt * 0.55);
  camera.lookAt(lookTarget);
  camera.updateProjectionMatrix();
}

export function buildScene() {
  const renderer = new THREE.WebGLRenderer({
    canvas: $("world"),
    antialias: false,
    powerPreference: "high-performance",
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#426d63");
  scene.fog = new THREE.Fog("#426d63", 34, 100);
  view.renderer = renderer;
  view.scene = scene;
  view.camera = new THREE.OrthographicCamera(-14, 14, 9, -9, 0.1, 160);
  view.hemiLight = new THREE.HemisphereLight("#e8edc7", "#263e34", 2.1);
  scene.add(view.hemiLight);
  view.fillLight = new THREE.DirectionalLight("#fff0d0", 1.5);
  view.fillLight.position.set(20, 7, 5);
  scene.add(view.fillLight);
  const sun = new THREE.DirectionalLight("#ffe2a0", 3.1);
  view.sunLight = sun;
  sun.position.set(10, 24, -18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    left: -28,
    right: 28,
    top: 25,
    bottom: -25,
    near: 1,
    far: 85,
  });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.035;
  scene.add(sun, sun.target);
  view.world = new WorldScene(scene, { reducedMotion: prefersReducedMotion });
  view.effects = new PixelEffects(scene, prefersReducedMotion);
  resizeScene();
}

export function updatePalette(dt, snap = false) {
  const { scene, sunLight, fillLight, hemiLight } = view;
  const level = BIOMES[view.world.index];
  const blend = snap ? 1 : 1 - Math.exp(-dt * 2.5);
  scene.background.lerp(new THREE.Color(level.sky), blend);
  scene.fog.color.copy(scene.background);
  scene.fog.near = THREE.MathUtils.lerp(scene.fog.near, level.fogNear, blend);
  scene.fog.far = THREE.MathUtils.lerp(scene.fog.far, level.fogFar, blend);
  const lights = [
    [sunLight, level.sun, level.sunPower],
    [fillLight, level.fill, level.fillPower],
    [hemiLight, level.hemi, level.hemiPower],
  ];
  for (const [light, color, power] of lights) {
    light.color.lerp(new THREE.Color(color), blend);
    light.intensity = THREE.MathUtils.lerp(light.intensity, power, blend);
  }
  hemiLight.groundColor.lerp(new THREE.Color(level.ground), blend);
}
