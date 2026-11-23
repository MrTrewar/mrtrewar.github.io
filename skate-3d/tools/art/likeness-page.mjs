// Browser side of the likeness sheet: draws one clip pose through the game's own rider sprite and
// composite pass (toon steps, sprite outline, sRGB) and hands back a PNG data URL.
import * as THREE from "three";

import {
  buildAngelFigure,
  enterAngelPose,
  flapAngel,
} from "../../render/angel-figure.mjs";
import { PostPass } from "../../render/post-pass.mjs";
import {
  ANCHOR_TEXEL,
  RiderSprite,
  SPRITE_TEXELS,
} from "../../render/rider-sprite.mjs";
import { PIXELS_PER_UNIT } from "../../render/pixel-grid.mjs";
import { ClipPlayer } from "../../rider/clips.mjs";
import { loadRig, rig } from "../../rider/rig.mjs";

const canvas = document.getElementById("pose");
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: false,
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(1);
renderer.setSize(SPRITE_TEXELS, SPRITE_TEXELS, false);
const sprite = new RiderSprite();
const post = new PostPass({ near: 0.1, far: 160 });
post.setSize(SPRITE_TEXELS, SPRITE_TEXELS, 1);
const backdrop = new THREE.Scene();
const empty = new THREE.Scene();
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);

// zoom > 1 draws the figure larger than in the game (the sheet shows it 64 px tall);
// center (world units above the wheels) frames a detail such as the head instead of the feet.
function frame(zoom, center) {
  const units = SPRITE_TEXELS / PIXELS_PER_UNIT / zoom;
  const left = ANCHOR_TEXEL[0] / PIXELS_PER_UNIT / zoom;
  const below =
    center === undefined ? ANCHOR_TEXEL[1] / PIXELS_PER_UNIT / zoom : units / 2 - center;
  Object.assign(sprite.camera, {
    left: -left,
    right: units - left,
    top: units - below,
    bottom: -below,
  });
  sprite.camera.updateProjectionMatrix();
}

async function start() {
  await loadRig();
  const clips = new ClipPlayer(rig.root, rig.animations);
  window.renderPose = ({
    clip,
    time = 0,
    board = true,
    background,
    zoom = 1,
    center,
  }) => {
    backdrop.background = new THREE.Color(background);
    rig.board.visible = board;
    frame(zoom, center);
    clips.pose(clip, time);
    sprite.render(renderer, rig.scene);
    post.setFrame({
      rider: {
        texture: sprite.target.texture,
        origin: [0, 0],
        size: SPRITE_TEXELS,
        visible: true,
      },
    });
    post.render(renderer, { backdrop, play: empty, overlay: empty, camera });
    return canvas.toDataURL("image/png");
  };
  // The angel pose (no board, arms beating); call it after the skate clips, it keeps the pose.
  let angel = false;
  window.renderAngel = ({ time = 0, zoom = 1, center, background }) => {
    if (!angel) {
      buildAngelFigure();
      enterAngelPose(clips);
      angel = true;
    }
    backdrop.background = new THREE.Color(background);
    frame(zoom, center);
    flapAngel(time, 0.5);
    sprite.render(renderer, rig.scene);
    post.setFrame({
      rider: {
        texture: sprite.target.texture,
        origin: [0, 0],
        size: SPRITE_TEXELS,
        visible: true,
      },
    });
    post.render(renderer, { backdrop, play: empty, overlay: empty, camera });
    return canvas.toDataURL("image/png");
  };
  window.clipNames = () => rig.animations.map((clip) => clip.name);
  window.likenessReady = true;
}

start();
