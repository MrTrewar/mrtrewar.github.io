import * as THREE from 'three';

const materials = new Map();
const cube = new THREE.BoxGeometry(1, 1, 1);
const cylinder = new THREE.CylinderGeometry(.7, 1, 1, 7);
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
function leafGeometry() {
  const positions = [], uvs = [], indices = [];
  for (let row = 0; row <= 8; row++) {
    const t = row / 8, width = Math.pow(Math.sin(t * Math.PI), .65) * .5;
    for (let side = -1; side <= 1; side++) {
      positions.push(side * width, t, side === 0 ? Math.sin(t * Math.PI) * .12 : -.03);
      uvs.push((side + 1) / 2, t);
    }
    if (row < 8) for (let side = 0; side < 2; side++) {
      const a = row * 3 + side;
      indices.push(a, a + 1, a + 3, a + 1, a + 4, a + 3);
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); geo.setIndex(indices); geo.computeVertexNormals(); return geo;
}
const leaf = leafGeometry();
function palmGeometry() {
  const p=[],uv=[],indices=[];
  function triangle(a,b,c) {
    const n=p.length/3;for(const v of [a,b,c]){p.push(...v);uv.push(v[0]+.5,v[1]);}indices.push(n,n+1,n+2);
  }
  for(let i=0;i<12;i++) {
    const t=.08+i*.072,w=Math.sin(t*Math.PI)*.47,z=Math.sin(t*Math.PI)*.1;
    for(const side of [-1,1])triangle([side*.009,t,z],[side*w,t+.12,-.06],[side*.012,t+.065,z]);
  }
  triangle([-.012,0,0],[.012,0,0],[.008,1,0]);triangle([-.012,0,0],[.008,1,0],[-.008,1,0]);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();return geo;
}
const palm=palmGeometry();
function leafMaterial(hex) {
  const key = hex + 'leaf'; if (materials.has(key)) return materials.get(key);
  const canvas = document.createElement('canvas'); canvas.width = 16; canvas.height = 32;
  const ctx = canvas.getContext('2d'), rng = random(735);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 16; x++) {
    const vein = x === 7 || x === 8 || (y + Math.abs(x - 8)) % 7 === 0;
    const shade = vein ? 1.22 : .72 + Math.floor(rng() * 4) * .11;
    color.set(hex).multiplyScalar(shade); ctx.fillStyle = '#' + color.getHexString(); ctx.fillRect(x, y, 1, 1);
  }
  const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = map.minFilter = THREE.NearestFilter; map.generateMipmaps = false;
  const mat = new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: 1 });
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
      mesh.castShadow = true; mesh.receiveShadow = true;
      mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingSphere(); this.parent.add(mesh);
    }
  }
}
function frond(batch, x, y, z, size, angle, hex, feathered = false) {
  batch.add(feathered ? palm : leaf, leafMaterial(hex), [x, y, z], [size * .52, size, size], [0, Math.PI / 2, angle]);
}
function vine(batch, x, y, z, length, seed) {
  for (let i = 0; i < length; i += .8) {
    const offset = Math.sin(i * .45 + seed) * .3;
    batch.box([x, y - i, z + offset], [.05, .83, .055], '#5b6936', 'wood');
    if (Math.floor(i * 3) % 2 === 0) frond(batch, x + .04, y - i, z + offset, .55, i % 2 ? -.8 : .8, '#6c8438');
  }
}
