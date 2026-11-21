// Player settings. Reduced motion starts from the system preference (prefers-reduced-motion);
// the switch in the settings menu arrives with phase 4 and writes `settings.reducedMotion`.
// Scene parts read it when they are built, the camera shake reads it every frame.
import { prefersReducedMotion } from "./dom.mjs";

export const settings = { reducedMotion: prefersReducedMotion };
