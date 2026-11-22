// Backdrop of Neon District and Pharaoh Dunes (phase 5 part 2), built like the jungle one
// (diorama rule): the palette sky is the scene background, in front of it a moon or sun with a
// halo, optionally a far plane from an old 2D background, three silhouette layers with parallax,
// a ground strip with its own tile (wet street, sand) and glows on the layers (signs, lamps).
// A world passes its content:
//   celestial: { color, radius, screenHeight, screenShift, halo, haloSize, detail? (ShapeBuilder) }
//   farPlane:  { url, texels: [w, h], bottom, speed } or null
//   layers:    { far, mid, near } ShapeBuilders, period: their repeat width
//   reflection: ShapeBuilder drawn on the ground, moving with the near layer (wet street)
//   ground:    { pattern, tones, top, flow } flow: texels per second the ground runs on its own
//   glows:     [{ layer, x, y, size, color }] halos that follow their layer
import * as THREE from "three";

import { HaloPool } from "../halo-pool.mjs";
import { snapToGrid } from "../pixel-grid.mjs";
import { steppedTime, swayMaterial } from "../sway-material.mjs";
import { tileTexture } from "../tiled-pool.mjs";

const DEPTH = Object.freeze({
  far: -70,
  celestial: -66,
  layers: { far: -60, mid: -45, near: -30 },
  ground: -8,
  reflection: -7.9,
});
const SPEED = Object.freeze({ far: 0.18, mid: 0.32, near: 0.5 });
const GROUND_BOTTOM = -60;
const WIDTH = 96;
const HALO_CAPACITY = 96;
const wrap = (value, period) => ((value % period) + period) % period;

function facingPlane(width, height) {
  const geometry = new THREE.PlaneGeometry(width, height);
  geometry.rotateY(Math.PI / 2);
  return geometry;
}

function texturedMesh(geometry, texture, depth, transparent = false) {
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({ map: texture, fog: false, transparent }),
  );
  mesh.position.x = depth;
  mesh.frustumCulled = false;
  return mesh;
}

export class LayeredBackdrop {
  constructor(root, content, { reducedMotion = false, farPlane = true } = {}) {
    this.root = root;
    this.content = content;
    this.reducedMotion = reducedMotion;
    this.material = swayMaterial({ reducedMotion });
    this.buildCelestial(content.celestial);
    if (farPlane && content.farPlane) this.buildFarPlane(content.farPlane);
    this.layers = Object.entries(DEPTH.layers).map(([name, depth]) => {
      const mesh = new THREE.Mesh(
        content.layers[name].build(content.period, 3),
        this.material,
      );
      mesh.position.x = depth;
      mesh.frustumCulled = false;
      root.add(mesh);
      return { name, depth, speed: SPEED[name], mesh };
    });
    this.byName = Object.fromEntries(
      this.layers.map((layer) => [layer.name, layer]),
    );
    if (content.reflection) {
      this.reflection = new THREE.Mesh(
        content.reflection.build(content.period, 3),
        this.material,
      );
      this.reflection.position.x = DEPTH.reflection;
      this.reflection.frustumCulled = false;
      root.add(this.reflection);
    }
    this.buildGround(content.ground);
    this.halos = new HaloPool(root, HALO_CAPACITY);
  }

  buildCelestial({ color, radius, detail }) {
    this.celestial = new THREE.Group();
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(radius, 24).rotateY(Math.PI / 2),
      new THREE.MeshBasicMaterial({ color, fog: false }),
    );
    this.celestial.add(disc);
    if (detail) {
      const marks = new THREE.Mesh(detail.build(), this.material);
      marks.position.x = 0.05;
      this.celestial.add(marks);
    }
    this.celestial.position.x = DEPTH.celestial;
    this.root.add(this.celestial);
  }

  buildFarPlane({ url, texels, bottom }) {
    const texture = new THREE.TextureLoader().load(url);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.magFilter = texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
    texture.wrapS = THREE.RepeatWrapping;
    texture.repeat.set((WIDTH * 16) / texels[0], 1);
    const height = texels[1] / 16;
    this.farTexture = texture;
    this.farPlane = texturedMesh(
      facingPlane(WIDTH, height),
      texture,
      DEPTH.far,
    );
    this.farPlane.userData.centerY = bottom + height / 2;
    this.root.add(this.farPlane);
  }

  buildGround({ pattern, tones, top }) {
    const texture = tileTexture(pattern, tones).clone();
    texture.needsUpdate = true;
    const height = top - GROUND_BOTTOM;
    texture.repeat.set(WIDTH, height);
    this.groundTexture = texture;
    this.ground = texturedMesh(
      facingPlane(WIDTH, height),
      texture,
      DEPTH.ground,
    );
    this.ground.position.y = (top + GROUND_BOTTOM) / 2;
    this.root.add(this.ground);
  }

  updateFarPlane(distance, camera) {
    if (!this.farPlane) return;
    const { speed, texels } = this.content.farPlane;
    this.farPlane.position.set(
      DEPTH.far,
      snapToGrid(this.farPlane.userData.centerY + camera.y * (1 - speed)),
      camera.z,
    );
    this.farTexture.offset.x =
      Math.round((distance - camera.z) * speed * 16) / texels[0];
  }

  // The layers repeat every period; halos follow their layer's snapped position.
  updateGlows(camera) {
    const reach = camera.width / 2 + 3;
    const { period } = this.content;
    for (const glow of this.content.glows) {
      const position = this.byName[glow.layer].mesh.position;
      for (const copy of [-1, 0, 1]) {
        const z = position.z - glow.x - copy * period;
        if (Math.abs(z - camera.z) > reach) continue;
        this.halos.push(
          this.byName[glow.layer].depth + 0.5,
          position.y + glow.y,
          z,
          glow.size,
          glow.color,
        );
      }
    }
  }

  // camera: { z, y, width, height } of the current view; all offsets land on the pixel grid.
  update(distance, time, camera) {
    const step = steppedTime(time);
    this.material.userData.uniforms.swayTime.value = step;
    const { period, celestial, ground } = this.content;
    for (const layer of this.layers) {
      layer.mesh.position.z = snapToGrid(
        wrap(distance * layer.speed, period) + camera.z * (1 - layer.speed),
      );
      layer.mesh.position.y = snapToGrid(camera.y * (1 - layer.speed));
    }
    if (this.reflection) {
      // Mirrored at the ground line: moves sideways with the near layer, stays on the ground.
      this.reflection.position.z = this.byName.near.mesh.position.z;
    }
    this.updateFarPlane(distance, camera);
    const centre = [
      snapToGrid(camera.y + camera.height * celestial.screenHeight),
      snapToGrid(camera.z - camera.width * celestial.screenShift),
    ];
    this.celestial.position.set(DEPTH.celestial, ...centre);
    this.ground.position.z = camera.z;
    this.groundTexture.offset.x =
      Math.round(
        (distance - camera.z) * 16 +
          (this.reducedMotion ? 0 : step * ground.flow),
      ) / 16;
    this.halos.begin();
    this.halos.push(
      DEPTH.celestial + 0.5,
      ...centre,
      celestial.haloSize,
      celestial.halo,
    );
    this.updateGlows(camera);
    this.halos.end();
  }
}
