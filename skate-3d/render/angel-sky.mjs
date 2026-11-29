// The angel sky (spec 16.6): nine colour bands with a two-pixel checker between neighbours, like
// the skate sky (6.1), from the jungle morning to a bright high sky in five steps of flight
// height, with a pixel sun. A full-view quad in the backdrop; every fragment is one game pixel.
import * as THREE from "three";

// Per world (phase 5 part 2): the low sky is the world's skate sky (spec 6.2), the high one a
// brighter step of it; the sun is the jungle sun, the Neon moon or the Dunes evening sun.
const SKIES = Object.freeze([
  Object.freeze({
    low: ["#0f3b3a", "#1f5c56", "#2f7a6b", "#8fc7a0", "#d9e6a1"],
    high: ["#2f7a6b", "#4f9a82", "#8fc7a0", "#c6e0a8", "#fff3ac"],
    sun: "#fff3ac",
    rim: "#ffd76a",
  }),
  Object.freeze({
    low: ["#0a0f24", "#151a3f", "#2a1f55", "#5a2a6e", "#b8457a"],
    high: ["#2a1f55", "#4a2a6e", "#7a3a86", "#b8569a", "#ffb0c8"],
    sun: "#d8e4ff",
    rim: "#8fa2d8",
  }),
  Object.freeze({
    low: ["#2b1b4a", "#6a2f6b", "#c4506a", "#f08a4b", "#ffc66b"],
    high: ["#6a2f6b", "#a8406a", "#f08a4b", "#ffc66b", "#fff0c0"],
    sun: "#ffe08a",
    rim: "#ff9a5a",
  }),
]);
// Height (metres) at which the sky reaches its brightest step.
export const BRIGHT_AT = 900;
const STEPS = 5;

const colors = (list) => list.map((hex) => new THREE.Color(hex));

const VERTEX = /* glsl */ `
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const FRAGMENT = /* glsl */ `
precision highp float;
uniform vec3 low[5];
uniform vec3 high[5];
uniform float lift;
uniform vec2 gameSize;
uniform vec2 sun;
uniform float sunRadius;
uniform vec3 sunColor;
uniform vec3 sunRim;

vec3 keyColor(int index) {
  vec3 a = low[0]; vec3 b = high[0];
  for (int i = 1; i < 5; i++) if (i == index) { a = low[i]; b = high[i]; }
  return mix(a, b, lift);
}

// Band i of nine: the five key colours and the midpoints between them, top to horizon.
vec3 band(float i) {
  float key = i * 0.5;
  int lower = int(floor(key));
  vec3 a = keyColor(lower);
  vec3 b = keyColor(min(lower + 1, 4));
  return mix(a, b, key - floor(key));
}

void main() {
  vec2 texel = floor(gl_FragCoord.xy);
  float fromTop = (gameSize.y - 1.0 - texel.y) / gameSize.y;
  float position = fromTop * 9.0;
  float index = min(8.0, floor(position));
  float rows = (position - index) * gameSize.y / 9.0;
  float checker = mod(texel.x + texel.y, 2.0);
  if (index > 0.0 && rows < 2.0 && checker < 1.0) index -= 1.0;
  vec3 color = band(index);
  float distanceToSun = length(texel - sun);
  if (distanceToSun < sunRadius + 2.0) color = sunRim;
  if (distanceToSun < sunRadius) color = sunColor;
  gl_FragColor = vec4(color, 1.0);
}`;

export class AngelSky {
  constructor(scene) {
    this.material = new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: {
        low: { value: colors(SKIES[0].low) },
        high: { value: colors(SKIES[0].high) },
        lift: { value: 0 },
        gameSize: { value: new THREE.Vector2(2, 2) },
        sun: { value: new THREE.Vector2() },
        sunRadius: { value: 14 },
        sunColor: { value: new THREE.Color("#fff3ac") },
        sunRim: { value: new THREE.Color("#ffd76a") },
      },
      depthTest: false,
      depthWrite: false,
    });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -10;
    scene.add(this.mesh);
  }

  // world: index of the world the rider fell in; only uniforms change, no new shader.
  setWorld(world) {
    const sky = SKIES[world] ?? SKIES[0];
    const uniforms = this.material.uniforms;
    sky.low.forEach((hex, index) => uniforms.low.value[index].set(hex));
    sky.high.forEach((hex, index) => uniforms.high.value[index].set(hex));
    uniforms.sunColor.value.set(sky.sun);
    uniforms.sunRim.value.set(sky.rim);
  }

  // The sun stands in the upper right of the play column (fieldWidth in game pixels).
  resize(gameWidth, gameHeight, fieldWidth = gameWidth) {
    const uniforms = this.material.uniforms;
    uniforms.gameSize.value.set(gameWidth, gameHeight);
    uniforms.sun.value.set(
      Math.round(gameWidth / 2 + fieldWidth * 0.26),
      Math.round(gameHeight * 0.78),
    );
    uniforms.sunRadius.value = Math.max(8, Math.round(gameHeight * 0.035));
  }

  // altitude in metres; the sky brightens in five steps up to BRIGHT_AT.
  update(altitude) {
    const share = Math.min(1, Math.max(0, altitude / BRIGHT_AT));
    this.material.uniforms.lift.value = Math.floor(share * STEPS) / STEPS;
  }
}
