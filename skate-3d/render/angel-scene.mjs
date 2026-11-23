// The angel section's own scenes in the pixel pipeline (spec 16.6): backdrop (sky, clouds,
// crowns, vines), play layer (enemies and shots, with the depth outline) and overlay (bursts),
// one orthographic camera from the side camera's direction, and the angel's own pixel grid.
import * as THREE from "three";

import { chooseAngelGrid, fieldForGrid } from "../angel/field.mjs";
import { rig } from "../rider/rig.mjs";
import { AngelActors } from "./angel-actors.mjs";
import { AngelBackdrop } from "./angel-backdrop.mjs";
import { setFieldClip } from "./angel-instances.mjs";
import { PIXELS_PER_UNIT } from "./pixel-grid.mjs";
import { riderView } from "./rider.mjs";
import { ANCHOR_TEXEL, SPRITE_TEXELS } from "./rider-sprite.mjs";
import { resizeScene, view } from "./scene.mjs";

const CAMERA_DISTANCE = 32;
// The angel's position is its chest; the sprite's anchor texel is at the feet, this far below.
export const CHEST_HEIGHT = 2.2;

export const angelView = {
  active: false,
  backdrop: null,
  play: null,
  overlay: null,
  camera: null,
  scenery: null,
  actors: null,
  grid: null,
  width: 40,
  height: 24,
  field: { width: 20, height: 24 },
};

export function buildAngelScene() {
  const backdrop = new THREE.Scene();
  const play = new THREE.Scene();
  const overlay = new THREE.Scene();
  backdrop.background = new THREE.Color("#0f3b3a");
  const camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 160);
  Object.assign(angelView, {
    backdrop,
    play,
    overlay,
    camera,
    scenery: new AngelBackdrop(backdrop),
    actors: new AngelActors(play, overlay),
  });
}

// The angel grid for this window; the canvas and the layer targets take its size.
export function applyAngelGrid() {
  const ratio = window.devicePixelRatio || 1;
  const grid = chooseAngelGrid({
    deviceWidth: Math.round(innerWidth * ratio),
    deviceHeight: Math.round(innerHeight * ratio),
  });
  const { renderer, post } = view;
  renderer.setSize(
    grid.gameWidth * grid.scale,
    grid.gameHeight * grid.scale,
    false,
  );
  const canvas = renderer.domElement;
  canvas.style.width = `${(grid.gameWidth * grid.scale) / ratio}px`;
  canvas.style.height = `${(grid.gameHeight * grid.scale) / ratio}px`;
  post.setSize(grid.gameWidth, grid.gameHeight, grid.scale);
  angelView.grid = grid;
  angelView.width = grid.unitsWide;
  angelView.height = grid.unitsHigh;
  const { camera } = angelView;
  Object.assign(camera, {
    left: -grid.unitsWide / 2,
    right: grid.unitsWide / 2,
    top: grid.unitsHigh / 2,
    bottom: -grid.unitsHigh / 2,
  });
  camera.position.set(CAMERA_DISTANCE, grid.unitsHigh / 2, 0);
  camera.lookAt(0, grid.unitsHigh / 2, 0);
  camera.updateProjectionMatrix();
  return grid;
}

// Enters the angel scenes; the field is fixed for the whole section (determinism).
export function enterAngelScene() {
  const grid = applyAngelGrid();
  // Phase 5 part 2: the sky keeps the colours of the world the rider fell in.
  angelView.scenery.sky.setWorld(view.world?.index ?? 0);
  angelView.field = fieldForGrid(grid);
  setFieldClip(angelView.field.width);
  angelView.scenery.resize(
    {
      width: grid.unitsWide,
      height: grid.unitsHigh,
      fieldWidth: angelView.field.width,
    },
    grid,
  );
  angelView.actors.reset();
  angelView.active = true;
  return angelView.field;
}

export function leaveAngelScene() {
  if (!angelView.active) return;
  angelView.active = false;
  view.post.setFade(1);
  resizeScene();
}

// On a resize during the section only the grid follows; the field stays.
export function resizeAngelScene() {
  const grid = applyAngelGrid();
  angelView.scenery.resize(
    {
      width: grid.unitsWide,
      height: grid.unitsHigh,
      fieldWidth: angelView.field.width,
    },
    grid,
  );
}

// Field point → game pixel (x from the left, y from the bottom).
export function angelGamePixel(x, y) {
  return [
    Math.round((x + angelView.width / 2) * PIXELS_PER_UNIT),
    Math.round(y * PIXELS_PER_UNIT),
  ];
}

// CSS pixel (from the top left) of a field point, for labels over the play field.
export function angelScreenPoint(x, y) {
  const { grid } = angelView;
  if (!grid) return null;
  const [gameX, gameY] = angelGamePixel(x, y);
  const factor = grid.scale / (window.devicePixelRatio || 1);
  return { x: gameX * factor, y: (grid.gameHeight - gameY) * factor };
}

// figure: { x, y, visible } in field units; climb: scrolled units; altitude: metres.
export function renderAngelFrame({ figure, climb, altitude, run, dt }) {
  const { renderer, post } = view;
  angelView.scenery.update(climb, altitude);
  angelView.actors.update(run, dt);
  renderer.info.reset();
  if (figure.visible) riderView.sprite.render(renderer, rig.scene);
  const [x, y] = angelGamePixel(figure.x, figure.y - CHEST_HEIGHT);
  post.setFrame({
    shift: 0,
    rider: {
      texture: riderView.sprite.target.texture,
      origin: [x - ANCHOR_TEXEL[0], y - ANCHOR_TEXEL[1]],
      size: SPRITE_TEXELS,
      visible: figure.visible,
    },
    shadow: null,
  });
  post.render(renderer, angelView);
}
