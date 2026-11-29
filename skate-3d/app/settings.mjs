// Player settings at runtime (spec 10; model and storage in meta/settings.mjs). `settings` keeps
// the values the scene and the camera read every frame; reduced motion starts from the system
// preference (prefers-reduced-motion) until the player switches it in the settings dialog.
import {
  changeSettings,
  motionReduced,
  readSettings,
  saveSettings,
} from "../meta/settings.mjs";
import { prefersReducedMotion } from "./dom.mjs";

const storage = () => {
  try {
    return localStorage;
  } catch {
    return null;
  }
};

const stored = { value: readSettings(storage()) };

export const settings = {
  reducedMotion: motionReduced(stored.value, prefersReducedMotion),
};

export const storedSettings = () => stored.value;

// Saves a change; returns false when the browser blocks storage (the change still applies).
export function updateSettings(patch) {
  stored.value = changeSettings(stored.value, patch);
  settings.reducedMotion = motionReduced(stored.value, prefersReducedMotion);
  return saveSettings(storage(), stored.value);
}
