// The angel sky (spec 16.6): nine colour bands with a two-pixel checker between neighbours, like
// the skate sky (6.1), from the jungle morning to a bright high sky in five steps of flight
// height, with a pixel sun. A full-view quad in the backdrop; every fragment is one game pixel.
import * as THREE from "three";

const LOW = ["#0f3b3a", "#1f5c56", "#2f7a6b", "#8fc7a0", "#d9e6a1"];
const HIGH = ["#2f7a6b", "#4f9a82", "#8fc7a0", "#c6e0a8", "#fff3ac"];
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
        low: { value: colors(LOW) },
        high: { value: colors(HIGH) },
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
