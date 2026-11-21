// Pixel materials and instanced batches shared by the city and egypt worlds (pre-relaunch look).
import * as THREE from 'three';

const materials = new Map();
const cube = new THREE.BoxGeometry(1, 1, 1);
const transform = new THREE.Object3D();
const color = new THREE.Color();
function random(seed) {
  return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
}
export function pixelMaterial(hex, kind = 'stone') {
  const key = hex + kind;
  if (materials.has(key)) return materials.get(key);
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 32;
  const ctx = canvas.getContext('2d'), rng = random(783);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    let shade = .8 + Math.floor(rng() * 5) * .075;
    if (kind === 'wood') shade *= x % 9 === 0 ? .62 : 1;
    if (kind === 'stone' && (y === 0 || x === 0)) shade *= .7;
    color.set(hex).multiplyScalar(shade); ctx.fillStyle = '#' + color.getHexString(); ctx.fillRect(x, y, 1, 1);
  }
  const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = map.minFilter = THREE.NearestFilter; map.generateMipmaps = false;
  const mat = new THREE.MeshStandardMaterial({ map, roughness: kind === 'metal' ? .55 : .94, metalness: kind === 'metal' ? .4 : 0, flatShading: true });
  materials.set(key, mat); return mat;
}
export class Batch {
  constructor(parent) { this.parent = parent; this.groups = new Map(); }
  add(geo, mat, p, size, rotation = [0, 0, 0], tint = 1) {
    const key = geo.uuid + mat.uuid;
    if (!this.groups.has(key)) this.groups.set(key, { geo, mat, items: [] });
    transform.position.set(...p); transform.scale.set(...size); transform.rotation.set(...rotation); transform.updateMatrix();
    this.groups.get(key).items.push({ matrix: transform.matrix.clone(), tint });
  }
  box(p, size, hex, kind = 'stone', rotation) { this.add(cube, pixelMaterial(hex, kind), p, size, rotation); }
  finish() {
    for (const { geo, mat, items } of this.groups.values()) {
      const mesh = new THREE.InstancedMesh(geo, mat, items.length);
      items.forEach((item, i) => { mesh.setMatrixAt(i, item.matrix); mesh.setColorAt(i, new THREE.Color(item.tint, item.tint, item.tint)); });
      mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingSphere(); this.parent.add(mesh);
    }
  }
}
