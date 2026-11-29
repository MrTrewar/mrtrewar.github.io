// Frame assembly: backdrop, play layer and overlay each go into their own game-resolution target,
// the rider into its 96×96 sprite (render/rider-sprite.mjs); one full-screen pass composes them at
// device resolution (render/composite-shader.mjs). Only the play layer carries the depth outline and
// the scroll remainder, so the world glides by device pixels while the rider stays on the game grid.
import * as THREE from "three";

import { COMPOSITE_FRAGMENT, COMPOSITE_VERTEX } from "./composite-shader.mjs";

export const OUTLINE_COLOR = "#1a1024";
// Depth is linear for the orthographic camera: 0.5 world units between neighbours make a line.
const OUTLINE_GAP_UNITS = 0.5;
const NO_SHADOW = [0, 0, 0, 0];

function layerTarget(depthTexture = null) {
  return new THREE.WebGLRenderTarget(2, 2, {
    type: THREE.HalfFloatType,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    generateMipmaps: false,
    depthTexture,
  });
}

export class PostPass {
  constructor({ near, far }) {
    this.back = layerTarget();
    this.play = layerTarget(new THREE.DepthTexture(2, 2));
    this.over = layerTarget();
    // Kept for precompileShaders(): programs are linked against a float target.
    this.target = this.play;
    this.material = new THREE.ShaderMaterial({
      vertexShader: COMPOSITE_VERTEX,
      fragmentShader: COMPOSITE_FRAGMENT,
      uniforms: {
        tBack: { value: this.back.texture },
        tPlay: { value: this.play.texture },
        tDepth: { value: this.play.depthTexture },
        tOver: { value: this.over.texture },
        tRider: { value: null },
        gameSize: { value: new THREE.Vector2(2, 2) },
        pixelScale: { value: 1 },
        playShift: { value: 0 },
        outlineColor: { value: new THREE.Color(OUTLINE_COLOR) },
        depthThreshold: { value: OUTLINE_GAP_UNITS / (far - near) },
        // ACES stays off (decision of phase 1): the palettes of spec 6.2 are final sRGB colours
        // and most of the scene is unlit, so a filmic curve would only darken and desaturate them.
        acesToneMapping: { value: false },
        riderVisible: { value: false },
        riderOrigin: { value: new THREE.Vector2() },
        riderSize: { value: 96 },
        shadowRect: { value: new THREE.Vector4(...NO_SHADOW) },
        shadowAlpha: { value: 0.55 },
        tFade: { value: null },
        fadeAmount: { value: 1 },
        fadeSize: { value: new THREE.Vector2(1, 1) },
      },
      depthTest: false,
      depthWrite: false,
    });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material);
    this.quad.frustumCulled = false;
    this.scene = new THREE.Scene();
    this.scene.add(this.quad);
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    // Target of freeze(); precompileShaders() also links the composite against it.
    this.frozen = new THREE.WebGLRenderTarget(2, 2, { generateMipmaps: false });
  }

  setSize(width, height, pixelScale = 1) {
    for (const target of [this.back, this.play, this.over])
      target.setSize(width, height);
    this.material.uniforms.gameSize.value.set(width, height);
    this.material.uniforms.pixelScale.value = pixelScale;
  }

  // frame: { shift (game px), rider: { texture, origin, visible, size }, shadow: [x0, y0, x1, y1] | null }
  setFrame({ shift = 0, rider, shadow }) {
    const uniforms = this.material.uniforms;
    uniforms.playShift.value = shift;
    uniforms.riderVisible.value = Boolean(rider?.visible && rider.texture);
    if (rider?.texture) {
      uniforms.tRider.value = rider.texture;
      uniforms.riderOrigin.value.set(...rider.origin);
      uniforms.riderSize.value = rider.size;
    }
    uniforms.shadowRect.value.set(...(shadow || NO_SHADOW));
  }

  // Freezes the next frame into a texture at device resolution (angel transition, spec 16.2);
  // later frames dissolve from it while setFade(share) is below 1.
  freeze(renderer, layers, width, height) {
    this.frozen.setSize(width, height);
    this.render(renderer, layers, this.frozen);
    this.material.uniforms.tFade.value = this.frozen.texture;
    this.material.uniforms.fadeSize.value.set(width, height);
  }

  setFade(share) {
    this.material.uniforms.fadeAmount.value = share;
  }

  // The backdrop clears with its own background; play layer and overlay start transparent, so the
  // composite can lay them over the backdrop with premultiplied alpha.
  render(renderer, { backdrop, play, overlay, camera }, output = null) {
    const autoClear = renderer.autoClear;
    renderer.autoClear = true;
    renderer.setRenderTarget(this.back);
    renderer.render(backdrop, camera);
    renderer.autoClear = false;
    for (const [target, scene] of [
      [this.play, play],
      [this.over, overlay],
    ]) {
      renderer.setRenderTarget(target);
      renderer.setClearColor(0x000000, 0);
      renderer.clear(true, true, true);
      renderer.render(scene, camera);
    }
    renderer.setRenderTarget(output);
    renderer.render(this.scene, this.camera);
    renderer.setRenderTarget(null);
    renderer.autoClear = autoClear;
  }
}
