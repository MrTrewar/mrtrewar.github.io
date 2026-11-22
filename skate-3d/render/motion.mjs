// Reduced motion switched at runtime (settings dialog, spec 10): the scene parts were built with
// the value of app/settings.mjs and keep their own flag; this hands them the new one. Sway shaders
// read their amount from a uniform, so the change shows in the next frame.
import { view } from "./scene.mjs";
import { SWAY_UNITS } from "./sway-material.mjs";

function setSway(part, value) {
  if (!part) return;
  part.reducedMotion = value;
  const uniforms = part.material?.userData.uniforms;
  if (uniforms) uniforms.swayAmount.value = value ? 0 : SWAY_UNITS;
}

export function applyReducedMotion(value) {
  view.effects?.setReducedMotion(value);
  for (const world of view.world?.worlds || []) {
    if (world.scene.setReducedMotion) {
      world.scene.setReducedMotion(value);
      continue;
    }
    setSway(world.scene.backdrop, value);
    setSway(world.scene.foreground, value);
  }
  document.body.classList.toggle("reduce-motion", value);
}
