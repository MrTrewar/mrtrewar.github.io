export const $ = (id) => document.getElementById(id);
export const isMobile = matchMedia("(pointer: coarse)").matches;
export const prefersReducedMotion = matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
