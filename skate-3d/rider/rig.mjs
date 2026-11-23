// Rider v2 (spec section 8): loads assets/rider-v2.glb, splits figure and board, gives both toon
// materials with light from the top left, and owns the small scene the rider sprite is drawn from.
//   scene → skater (squash, lean) → trickRig (pivot at the hips: flips, spins, stance mirror)
//         → rider (body: lift, pitch) and board (flip pivot at the deck)
import * as THREE from "three";

import { GLTFLoader } from "../vendor/GLTFLoader.js";

// Resolved from this module, so tools pages in other folders load the same file.
export const MODEL_URL = new URL(
  "../assets/rider-v2.glb?v=rider-v2-5",
  import.meta.url,
).href;
// Height of the trick pivot (hips) and of the board's flip axis above the wheels, in world units.
export const PIVOT = 1.85;
export const BOARD_CENTER = 0.42;
// The sprite deck (skateboard.png); unlocked decks replace it.
export const DEFAULT_DECK = "#f88b22";
// Toon steps (linear light) over the half-Lambert term: faces turned away get two darker steps,
// every face towards the light shows the palette tone itself (the sprite's own shading stays).
const TOON_STEPS = [140, 199, 255, 255];

export const rig = {
  scene: null,
  skater: null,
  trickRig: null,
  rider: null,
  board: null,
  deckMaterial: null,
  bones: new Map(),
  animations: [],
  root: null,
};

function gradientMap() {
  const texture = new THREE.DataTexture(
    new Uint8Array(TOON_STEPS),
    TOON_STEPS.length,
    1,
    THREE.RedFormat,
  );
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}

// The atlas keeps nearest sampling, but with box-filtered mip levels: at game size one game pixel
// covers about four head texels, and the mip level averages them like the sprite scaled down,
// instead of picking single beard or eye texels (a dark, noisy face at 844×390).
function toon(source, steps, color = "#ffffff") {
  const map = source.map;
  map.minFilter = THREE.NearestMipmapNearestFilter;
  map.magFilter = THREE.NearestFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return new THREE.MeshToonMaterial({ map, gradientMap: steps, color });
}

// Light from the top left and from the camera side, as on the sprite; toon steps do the rest.
function lightScene(scene) {
  const key = new THREE.DirectionalLight("#ffffff", Math.PI);
  key.position.set(2.0, 2.1, 1.2);
  scene.add(key, key.target);
}

// Bones only turn (the hips also move). The exporter writes constant scale and offset tracks for
// every bone and shares their accessors, so the clip keeps the moving tracks with arrays of its
// own: making the layers additive changes values in place.
const MOVING_TRACK = /(\.quaternion$)|(^Hips\.position$)/;

function boneClip(clip) {
  const tracks = clip.tracks
    .filter((track) => MOVING_TRACK.test(track.name))
    .map((track) => track.clone());
  return new THREE.AnimationClip(clip.name, clip.duration, tracks);
}

export async function loadRig() {
  const model = await new GLTFLoader().loadAsync(MODEL_URL);
  const scene = new THREE.Scene();
  const skater = new THREE.Group();
  const trickRig = new THREE.Group();
  const rider = new THREE.Group();
  const board = new THREE.Group();
  const boardModel = new THREE.Group();
  lightScene(scene);
  scene.add(skater);
  skater.add(trickRig);
  trickRig.position.y = PIVOT;
  trickRig.add(rider, board);
  rider.position.y = -PIVOT;
  board.add(boardModel);
  boardModel.position.y = -BOARD_CENTER;
  const steps = gradientMap();
  // The exported nodes sit at the origin; add() keeps their local transforms under the pivots.
  for (const child of [...model.scene.children]) {
    (child.name.startsWith("Board") ? boardModel : rider).add(child);
  }
  rider.traverse((object) => {
    if (object.isBone) rig.bones.set(object.name, object);
    if (object.isMesh) object.material = toon(object.material, steps);
    if (object.isMesh) object.frustumCulled = false;
  });
  boardModel.traverse((object) => {
    if (!object.isMesh) return;
    // GLTFLoader turns "Board.Deck" into "Board_Deck".
    const isDeck = object.name.includes("Deck");
    object.material = toon(object.material, steps, isDeck ? DEFAULT_DECK : "#ffffff");
    if (isDeck) rig.deckMaterial = object.material;
  });
  Object.assign(rig, {
    scene,
    skater,
    trickRig,
    rider,
    board,
    animations: model.animations.map(boneClip),
    root: rider.getObjectByName("RiderV2") || rider,
  });
  resetBoard();
  return rig;
}

export function resetBoard() {
  rig.board.position.set(0, BOARD_CENTER - PIVOT, 0);
  rig.board.rotation.set(0, 0, 0);
}

export function setDeckColor(color) {
  rig.deckMaterial?.color.set(color || DEFAULT_DECK);
}
