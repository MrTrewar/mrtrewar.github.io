// Backdrop of the angel section (spec 16.6): the sky by flight height, three cloud layers that
// drift down at different speeds, the tree crowns the angel rises from, and dark vines beside the
// play column when the view is wider than the field. Every layer snaps to whole game pixels.
import * as THREE from "three";

import { snapToGrid } from "./pixel-grid.mjs";
import { AngelSky } from "./angel-sky.mjs";
import { canopyShape, cloudShape, vineShape } from "./angel-shapes.mjs";
import { seededRandom } from "./shape-builder.mjs";

// Parallax per layer (share of the climb), cloud count and scale.
const CLOUD_LAYERS = Object.freeze([
  { parallax: 0.18, count: 5, scale: 0.7, depth: -6 },
  { parallax: 0.35, count: 4, scale: 1, depth: -4 },
  { parallax: 0.6, count: 3, scale: 1.35, depth: -2 },
]);
const VINE_PERIOD = 12;
const VINE_COUNT = 8;
const transform = new THREE.Object3D();

const material = () =>
  new THREE.MeshBasicMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    fog: false,
  });

export class AngelBackdrop {
  constructor(scene) {
    this.sky = new AngelSky(scene);
    const random = seededRandom(41);
    this.clouds = CLOUD_LAYERS.map((layer, index) => {
      const mesh = new THREE.InstancedMesh(
        cloudShape(index * 13 + 5),
        material(),
        layer.count,
      );
      mesh.frustumCulled = false;
      scene.add(mesh);
      const spots = Array.from({ length: layer.count }, () => ({
        x: random() * 2 - 1,
        y: random(),
      }));
      return { ...layer, mesh, spots };
    });
    // Built now (so precompileShaders links it), its geometry follows the view width on resize.
    this.canopy = new THREE.Mesh(canopyShape(40), material());
    this.canopy.frustumCulled = false;
    scene.add(this.canopy);
    this.vines = new THREE.InstancedMesh(
      vineShape(30, VINE_PERIOD),
      material(),
      VINE_COUNT * 2,
    );
    this.vines.frustumCulled = false;
    scene.add(this.vines);
    this.scene = scene;
    this.view = { width: 40, height: 24, fieldWidth: 20 };
  }

  resize(view, grid) {
    this.view = view;
    this.sky.resize(grid.gameWidth, grid.gameHeight, view.fieldWidth * 16);
    this.canopy.geometry.dispose();
    this.canopy.geometry = canopyShape(view.width);
  }

  // climb: scrolled units since the start; altitude: metres (sky brightness).
  update(climb, altitude) {
    const { width, height, fieldWidth } = this.view;
    this.sky.update(altitude);
    const wrap = height + 8;
    for (const layer of this.clouds) {
      layer.spots.forEach((spot, index) => {
        const y =
          ((((spot.y * wrap - climb * layer.parallax) % wrap) + wrap) % wrap) -
          4;
        transform.position.set(
          layer.depth,
          snapToGrid(y),
          -snapToGrid((spot.x * width) / 2),
        );
        transform.scale.setScalar(layer.scale);
        transform.updateMatrix();
        layer.mesh.setMatrixAt(index, transform.matrix);
      });
      layer.mesh.instanceMatrix.needsUpdate = true;
    }
    this.canopy.position.set(-1, snapToGrid(-climb * 0.9), 0);
    this.canopy.visible = climb < 16;
    this.updateVines(climb, width, height, fieldWidth);
  }

  updateVines(climb, width, height, fieldWidth) {
    const margin = (width - fieldWidth) / 2;
    this.vines.visible = margin > 0.5;
    if (!this.vines.visible) return;
    const offset = ((climb % VINE_PERIOD) + VINE_PERIOD) % VINE_PERIOD;
    let index = 0;
    for (const side of [-1, 1]) {
      for (let row = 0; row < VINE_COUNT; row++) {
        const y = row * VINE_PERIOD - offset - VINE_PERIOD;
        const x = side * (fieldWidth / 2 + 0.3);
        transform.position.set(0, snapToGrid(y), -snapToGrid(x));
        transform.scale.set(1, y > height + VINE_PERIOD ? 0 : 1, -side);
        transform.updateMatrix();
        this.vines.setMatrixAt(index++, transform.matrix);
      }
    }
    this.vines.instanceMatrix.needsUpdate = true;
  }
}
