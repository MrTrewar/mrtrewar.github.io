// One fullscreen pass: dark outline where the play layer meets something farther away,
// then linear → sRGB. The backdrop is drawn first and its depth cleared, so only the play
// layer (surfaces and rider) gets outlines.
import * as THREE from "three";

const VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const FRAGMENT = /* glsl */ `
precision highp float;
uniform highp sampler2D tColor;
uniform highp sampler2D tDepth;
uniform vec2 texel;
uniform vec3 outlineColor;
uniform float depthThreshold;
uniform bool acesToneMapping;
varying vec2 vUv;

vec3 acesFilm(vec3 color) {
  color *= 0.6;
  return clamp((color * (2.51 * color + 0.03)) / (color * (2.43 * color + 0.59) + 0.14), 0.0, 1.0);
}

vec3 toSRGB(vec3 linear) {
  vec3 low = linear * 12.92;
  vec3 high = 1.055 * pow(linear, vec3(1.0 / 2.4)) - 0.055;
  return mix(high, low, step(linear, vec3(0.0031308)));
}

void main() {
  vec3 color = texture2D(tColor, vUv).rgb;
  float depth = texture2D(tDepth, vUv).r;
  float nearest = min(
    min(texture2D(tDepth, vUv + vec2(texel.x, 0.0)).r, texture2D(tDepth, vUv - vec2(texel.x, 0.0)).r),
    min(texture2D(tDepth, vUv + vec2(0.0, texel.y)).r, texture2D(tDepth, vUv - vec2(0.0, texel.y)).r));
  // The farther pixel next to a nearer one carries the line, so outlines sit outside shapes.
  float edge = step(depthThreshold, depth - nearest);
  color = mix(color, outlineColor, edge);
  if (acesToneMapping) color = acesFilm(color);
  gl_FragColor = vec4(toSRGB(clamp(color, 0.0, 1.0)), 1.0);
}`;

export const OUTLINE_COLOR = "#1a1024";
// Depth is linear for the orthographic camera: 0.5 world units between neighbours make a line.
const OUTLINE_GAP_UNITS = 0.5;

export class PostPass {
  constructor({ near, far }) {
    this.target = new THREE.WebGLRenderTarget(2, 2, {
      type: THREE.HalfFloatType,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      generateMipmaps: false,
      depthTexture: new THREE.DepthTexture(2, 2),
    });
    this.material = new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: {
        tColor: { value: this.target.texture },
        tDepth: { value: this.target.depthTexture },
        texel: { value: new THREE.Vector2(0.5, 0.5) },
        outlineColor: { value: new THREE.Color(OUTLINE_COLOR) },
        depthThreshold: { value: OUTLINE_GAP_UNITS / (far - near) },
        // ACES stays off (decision of phase 1): the palettes of spec 6.2 are final sRGB colours
        // and most of the scene is unlit, so a filmic curve would only darken and desaturate them
        // (#f0dc9a deck tops turn khaki). The curve stays in the shader for lit worlds later.
        acesToneMapping: { value: false },
      },
      depthTest: false,
      depthWrite: false,
    });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material);
    this.quad.frustumCulled = false;
    this.scene = new THREE.Scene();
    this.scene.add(this.quad);
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }

  setSize(width, height) {
    this.target.setSize(width, height);
    this.material.uniforms.texel.value.set(1 / width, 1 / height);
  }

  // backdrop → clear depth → play layer, all into the target; then outline pass and overlay to the canvas.
  render(renderer, { backdrop, play, overlay, camera }) {
    const autoClear = renderer.autoClear;
    renderer.autoClear = false;
    renderer.setRenderTarget(this.target);
    renderer.clear(true, true, true);
    renderer.render(backdrop, camera);
    renderer.clearDepth();
    renderer.render(play, camera);
    renderer.setRenderTarget(null);
    renderer.clear(true, true, true);
    renderer.render(this.scene, this.camera);
    renderer.clearDepth();
    renderer.render(overlay, camera);
    renderer.autoClear = autoClear;
  }
}
