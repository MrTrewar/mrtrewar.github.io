// Hit-stop on a PERFECT landing (spec 3.4): the frame holds for two to four frames, longer for
// bigger landings (Sakurai: bigger hit, longer freeze, hard cap). Reduced motion holds one frame.
export const HIT_STOP = Object.freeze({
  minFrames: 2,
  maxFrames: 4,
  pointsPerFrame: 400,
  reducedFrames: 1,
  frameSeconds: 1 / 60,
});

export function hitStopFrames(points, reducedMotion = false) {
  if (reducedMotion) return HIT_STOP.reducedFrames;
  const extra = Math.floor(Math.max(0, points) / HIT_STOP.pointsPerFrame);
  return Math.min(HIT_STOP.maxFrames, HIT_STOP.minFrames + extra);
}

export const hitStopSeconds = (points, reducedMotion = false) =>
  hitStopFrames(points, reducedMotion) * HIT_STOP.frameSeconds;
