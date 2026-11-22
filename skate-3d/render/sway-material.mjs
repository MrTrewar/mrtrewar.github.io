// Vertex-coloured silhouettes that sway in whole texels at 10 steps per second (spec 6.4).
import * as THREE from "three";

const STEPS_PER_SECOND = 10;
export const SWAY_UNITS = 0.19;

export function steppedTime(seconds) {
  return Math.floor(seconds * STEPS_PER_SECOND) / STEPS_PER_SECOND;
}

export function swayMaterial({
  reducedMotion = false,
  transparent = false,
  opacity = 1,
} = {}) {
  const uniforms = {
    swayTime: { value: 0 },
    swayAmount: { value: reducedMotion ? 0 : SWAY_UNITS },
  };
  const material = new THREE.MeshBasicMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    fog: false,
    transparent,
    opacity,
  });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nattribute float sway;\nuniform float swayTime;\nuniform float swayAmount;",
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
  float swayOffset = sin(swayTime * 1.7 + position.z * 0.35 + position.y * 0.2) * swayAmount * sway;
  transformed.z += floor(swayOffset * 16.0 + 0.5) / 16.0;`,
      );
  };
  material.customProgramCacheKey = () => `sway-${transparent}`;
  material.userData.uniforms = uniforms;
  return material;
}
