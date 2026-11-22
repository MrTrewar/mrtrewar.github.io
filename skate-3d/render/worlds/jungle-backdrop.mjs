// Jungle backdrop (diorama rule): banded sky, sun, the old 2D background as far plane,
// three silhouette layers with stepped sway, waterfalls, river and fireflies.
import * as THREE from "three";

import { mergeGeometries } from "../../vendor/BufferGeometryUtils.js";
import { JUNGLE } from "../palettes.mjs";
import { HaloPool } from "../halo-pool.mjs";
import { snapToGrid } from "../pixel-grid.mjs";
import { steppedTime, swayMaterial } from "../sway-material.mjs";
import { tileTexture } from "../tiled-pool.mjs";
import { LAYER_PERIOD, buildSilhouettes } from "./jungle-silhouettes.mjs";

const FAR_PLANE = Object.freeze({
  url: "./assets/backdrops/jungle.png",
  texels: [273, 270],
  bottom: -9,
  depth: -70,
  speed: 0.08,
});
const LAYERS = Object.freeze([
  { name: "far", depth: -60, speed: 0.18 },
  { name: "mid", depth: -45, speed: 0.32 },
  { name: "near", depth: -30, speed: 0.5 },
]);
// Low morning sun in front of the far plane, behind the far trunks. Its centre sits 42 % below
// the top edge at 62 % of the width: under the score panel in every layout (the panel spans the
// full width in portrait) and away from the callouts and buttons on the right.
const SUN = Object.freeze({
  depth: -65,
  radius: 1.3,
  screenHeight: 0.08,
  screenShift: 0.12,
});
const RIVER = Object.freeze({ top: -9.2, bottom: -60, depth: -8 });
const FIREFLIES = 18;
// Halos sit just in front of their source: mushrooms on the near layer, fireflies at x = -12.
const HALOS = Object.freeze({
  capacity: 64,
  mushroomDepth: -29.5,
  mushroomScale: 2.3,
  fireflyDepth: -12.2,
  fireflySize: 0.75,
});
const transform = new THREE.Object3D();
const WATERFALL = Object.freeze({ width: 3.8, bottom: -9, top: 8 });
const wrap = (value, period) => ((value % period) + period) % period;

function facingPlane(width, height) {
  const geometry = new THREE.PlaneGeometry(width, height);
  geometry.rotateY(Math.PI / 2);
  return geometry;
}

function texturedMesh(geometry, texture, depth) {
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({ map: texture, fog: false }),
  );
  mesh.position.x = depth;
  mesh.frustumCulled = false;
  return mesh;
}

export class JungleBackdrop {
  // farPlane: false leaves only the painted sky behind the silhouettes (?backdrop=off).
  constructor(root, { reducedMotion = false, farPlane = true } = {}) {
    this.root = root;
    this.reducedMotion = reducedMotion;
    this.material = swayMaterial({ reducedMotion });
    this.buildSun();
    if (farPlane) this.buildFarPlane();
    this.buildLayers();
    this.buildRiver();
    this.buildFireflies();
    this.halos = new HaloPool(root, HALOS.capacity);
  }

  buildSun() {
    const sun = new THREE.Mesh(
      new THREE.CircleGeometry(SUN.radius, 18),
      new THREE.MeshBasicMaterial({ color: JUNGLE.sun, fog: false }),
    );
    sun.geometry.rotateY(Math.PI / 2);
    sun.position.set(SUN.depth, 0, 0);
    this.sun = sun;
    this.root.add(sun);
  }

  buildFarPlane() {
    const texture = new THREE.TextureLoader().load(FAR_PLANE.url);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.magFilter = texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
    texture.wrapS = THREE.RepeatWrapping;
    const [texelsWide, texelsHigh] = FAR_PLANE.texels;
    const width = 96;
    texture.repeat.set((width * 16) / texelsWide, 1);
    const height = texelsHigh / 16;
    this.farTexture = texture;
    this.farPlane = texturedMesh(
      facingPlane(width, height),
      texture,
      FAR_PLANE.depth,
    );
    this.farPlane.userData.centerY = FAR_PLANE.bottom + height / 2;
    this.root.add(this.farPlane);
  }

  buildLayers() {
    const content = buildSilhouettes();
    this.mushrooms = content.mushrooms;
    this.layers = LAYERS.map((layer) => {
      const mesh = new THREE.Mesh(
        content[layer.name].build(LAYER_PERIOD, 3),
        this.material,
      );
      mesh.position.x = layer.depth;
      mesh.frustumCulled = false;
      this.root.add(mesh);
      return { ...layer, mesh };
    });
    const falls = tileTexture("falls", JUNGLE.water);
    this.fallsTexture = falls;
    const pieces = [-1, 0, 1].flatMap((copy) =>
      content.waterfalls.map((screenX) => {
        const geometry = facingPlane(
          WATERFALL.width,
          WATERFALL.top - WATERFALL.bottom,
        );
        geometry.translate(
          0.5,
          (WATERFALL.top + WATERFALL.bottom) / 2,
          -screenX - copy * LAYER_PERIOD,
        );
        const uv = geometry.getAttribute("uv");
        for (let index = 0; index < uv.count; index++)
          uv.setXY(
            index,
            uv.getX(index) * WATERFALL.width,
            uv.getY(index) * (WATERFALL.top - WATERFALL.bottom),
          );
        return geometry;
      }),
    );
    const waterfalls = texturedMesh(mergeGeometries(pieces), falls, 0);
    this.layers[1].mesh.add(waterfalls);
  }

  buildRiver() {
    const texture = tileTexture("water", JUNGLE.water).clone();
    texture.needsUpdate = true;
    const width = 96;
    const height = RIVER.top - RIVER.bottom;
    texture.repeat.set(width, height);
    this.riverTexture = texture;
    this.river = texturedMesh(facingPlane(width, height), texture, RIVER.depth);
    this.river.position.y = (RIVER.top + RIVER.bottom) / 2;
    this.root.add(this.river);
  }

  buildFireflies() {
    const geometry = facingPlane(2 / 16, 2 / 16);
    this.fireflies = new THREE.InstancedMesh(
      geometry,
      new THREE.MeshBasicMaterial({ color: JUNGLE.firefly, fog: false }),
      FIREFLIES,
    );
    this.fireflies.position.x = -12;
    this.fireflies.frustumCulled = false;
    this.fireflies.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.fireflyPhase = Array.from({ length: FIREFLIES }, (_, index) => ({
      z: (index * 7.31) % 1,
      y: (index * 3.17) % 1,
      t: index * 1.3,
    }));
    this.root.add(this.fireflies);
  }

  updateFireflies(time, camera) {
    const step = this.reducedMotion ? 0 : steppedTime(time);
    this.fireflyPhase.forEach((phase, index) => {
      const z =
        camera.z +
        (phase.z - 0.5) * camera.width +
        Math.sin(step * 0.6 + phase.t) * 0.8;
      const y = -8 + phase.y * 12 + Math.cos(step * 0.9 + phase.t) * 0.5;
      const lit =
        this.reducedMotion || Math.sin(step * 2.1 + phase.t * 4) > -0.4;
      transform.position.set(0, snapToGrid(y), snapToGrid(z));
      transform.scale.setScalar(lit ? 1 : 0);
      if (lit)
        this.halos.push(
          HALOS.fireflyDepth,
          transform.position.y,
          transform.position.z,
          HALOS.fireflySize,
          JUNGLE.firefly,
        );
      transform.updateMatrix();
      this.fireflies.setMatrixAt(index, transform.matrix);
    });
    this.fireflies.instanceMatrix.needsUpdate = true;
  }

  updateFarPlane(distance, camera) {
    if (!this.farPlane) return;
    this.farPlane.position.set(
      FAR_PLANE.depth,
      snapToGrid(
        this.farPlane.userData.centerY + camera.y * (1 - FAR_PLANE.speed),
      ),
      camera.z,
    );
    // Glued to the camera: scrolls with the camera (distance − camera.z), not with the rider.
    this.farTexture.offset.x =
      Math.round((distance - camera.z) * FAR_PLANE.speed * 16) /
      FAR_PLANE.texels[0];
  }

  // camera: { z, y, width } of the current view; all offsets land on the pixel grid.
  update(distance, time, camera) {
    const step = steppedTime(time);
    this.material.userData.uniforms.swayTime.value = step;
    for (const layer of this.layers) {
      layer.mesh.position.z = snapToGrid(
        wrap(distance * layer.speed, LAYER_PERIOD) +
          camera.z * (1 - layer.speed),
      );
      layer.mesh.position.y = snapToGrid(camera.y * (1 - layer.speed));
    }
    this.updateFarPlane(distance, camera);
    this.sun.position.set(
      SUN.depth,
      snapToGrid(camera.y + camera.height * SUN.screenHeight),
      snapToGrid(camera.z - camera.width * SUN.screenShift),
    );
    this.river.position.z = camera.z;
    this.riverTexture.offset.x =
      Math.round(
        (distance - camera.z) * 16 + (this.reducedMotion ? 0 : step * 8),
      ) / 16;
    this.fallsTexture.offset.y = this.reducedMotion
      ? 0
      : Math.round(step * 30) / 16;
    this.halos.begin();
    this.updateMushroomHalos(camera);
    this.updateFireflies(time, camera);
    this.halos.end();
  }

  // The near layer repeats every LAYER_PERIOD; halos follow its snapped position.
  updateMushroomHalos(camera) {
    const near = this.layers[2].mesh.position;
    const reach = camera.width / 2 + 2;
    for (const copy of [-1, 0, 1])
      for (const cap of this.mushrooms) {
        const z = near.z - cap.x - copy * LAYER_PERIOD;
        if (Math.abs(z - camera.z) > reach) continue;
        this.halos.push(
          HALOS.mushroomDepth,
          near.y + cap.y,
          z,
          cap.radius * HALOS.mushroomScale,
          JUNGLE.mushroomGlow,
        );
      }
  }
}
