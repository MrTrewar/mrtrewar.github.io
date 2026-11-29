// Flat silhouette shapes in the z/y plane, facing the camera (+x). One builder becomes one
// BufferGeometry with per-vertex colour and a sway weight (0 = rooted, 1 = moves with wind).
// Screen x grows towards -z, so `left`/`right` below are screen directions.
import * as THREE from "three";

export class ShapeBuilder {
  constructor() {
    this.positions = [];
    this.colors = [];
    this.sway = [];
    this.color = new THREE.Color();
  }

  vertex(screenX, y, hex, sway = 0) {
    this.positions.push(0, y, -screenX);
    this.color.set(hex);
    this.colors.push(this.color.r, this.color.g, this.color.b);
    this.sway.push(sway);
  }

  triangle(a, b, c, hex) {
    for (const [screenX, y, sway] of [a, b, c])
      this.vertex(screenX, y, hex, sway);
  }

  // Axis-aligned or tapered quad between two heights; topLeft/topRight allow trunks that narrow.
  quad({
    left,
    right,
    bottom,
    top,
    topLeft = left,
    topRight = right,
    hex,
    sway = [0, 0],
  }) {
    const low = [left, bottom, sway[0]];
    const lowRight = [right, bottom, sway[0]];
    const high = [topLeft, top, sway[1]];
    const highRight = [topRight, top, sway[1]];
    this.triangle(low, lowRight, highRight, hex);
    this.triangle(low, highRight, high, hex);
  }

  rect(left, bottom, width, height, hex, sway) {
    this.quad({
      left,
      right: left + width,
      bottom,
      top: bottom + height,
      hex,
      sway,
    });
  }

  // A pointed leaf from base along an angle (radians, 0 = right, π/2 = up).
  leaf(baseX, baseY, angle, length, width, hex) {
    const along = [Math.cos(angle), Math.sin(angle)];
    const across = [-along[1], along[0]];
    const at = (t, side) => [
      baseX + along[0] * length * t + across[0] * width * side,
      baseY + along[1] * length * t + across[1] * width * side,
      t,
    ];
    const tip = at(1, 0);
    this.triangle(at(0, 0), at(0.45, 0.5), tip, hex);
    this.triangle(at(0, 0), tip, at(0.45, -0.5), hex);
  }

  frond(baseX, baseY, length, hex, spread = 1.2, leaves = 5) {
    for (let index = 0; index < leaves; index++) {
      const angle = Math.PI / 2 + (index / (leaves - 1) - 0.5) * spread * 2;
      this.leaf(
        baseX,
        baseY,
        angle,
        length * (0.75 + 0.25 * Math.cos(angle - Math.PI / 2)),
        length * 0.32,
        hex,
      );
    }
  }

  disc(
    centerX,
    centerY,
    radius,
    hex,
    segments = 16,
    from = 0,
    to = Math.PI * 2,
  ) {
    for (let index = 0; index < segments; index++) {
      const a = from + ((to - from) * index) / segments;
      const b = from + ((to - from) * (index + 1)) / segments;
      this.triangle(
        [centerX, centerY, 0],
        [centerX + Math.cos(a) * radius, centerY + Math.sin(a) * radius, 0],
        [centerX + Math.cos(b) * radius, centerY + Math.sin(b) * radius, 0],
        hex,
      );
    }
  }

  // Copies of the content side by side, so a layer can wrap around without visible seams.
  build(period = 0, copies = 1) {
    const geometry = new THREE.BufferGeometry();
    const count = this.positions.length / 3;
    const positions = new Float32Array(this.positions.length * copies);
    for (let copy = 0; copy < copies; copy++) {
      const shift = (copy - (copies - 1) / 2) * period;
      for (let index = 0; index < count; index++) {
        positions[(copy * count + index) * 3] = this.positions[index * 3];
        positions[(copy * count + index) * 3 + 1] =
          this.positions[index * 3 + 1];
        positions[(copy * count + index) * 3 + 2] =
          this.positions[index * 3 + 2] - shift;
      }
    }
    const repeat = (values) =>
      new Float32Array(Array.from({ length: copies }, () => values).flat());
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute(
      "color",
      new THREE.BufferAttribute(repeat(this.colors), 3),
    );
    geometry.setAttribute(
      "sway",
      new THREE.BufferAttribute(repeat(this.sway), 1),
    );
    return geometry;
  }
}

// Seeded random numbers so the scenery is the same on every visit.
export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
