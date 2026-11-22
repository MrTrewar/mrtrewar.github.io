// Crash timing (spec 3.7): one large and two small pixel bursts in 0.9 s; the result card slides in
// meanwhile and from 0.4 s Space, Enter or a tap start the next run. Reduced motion keeps the large one.
export const CRASH_DURATION = 0.9;
export const CARD_AFTER = 0.15;
export const RESTART_AFTER = 0.4;
export const BURST_LIFETIME = 0.6;
export const CRASH_SEQUENCE = Object.freeze(
  [
    { delay: 0, y: 0, z: 0, size: 8.8, particles: 90 },
    { delay: 0.14, y: 2.2, z: -2.6, size: 3.8, particles: 22 },
    { delay: 0.28, y: 1.1, z: 3.1, size: 4.2, particles: 22 },
  ].map(Object.freeze),
);

export function crashSequence(reducedMotion = false) {
  return reducedMotion ? CRASH_SEQUENCE.slice(0, 1) : CRASH_SEQUENCE;
}

export function explosionFrame(age) {
  return Math.min(7, Math.max(0, Math.floor((age / BURST_LIFETIME) * 8)));
}
