// Fixed-zoom side camera. Screen x grows towards -z, so a rider offset x appears at
// 0.5 + (x + center) / width of the screen width.
export const RIDER_ANCHOR = 0.3;
export const FOLLOW_BAND = Object.freeze([0.15, 0.6]);

// Camera centre on the z axis: rider at the anchor, followed only when it would leave the band.
export function sideCameraCenter(width, riderX = 0) {
  const neutral = (RIDER_ANCHOR - 0.5) * width;
  const lowest = (FOLLOW_BAND[0] - 0.5) * width - riderX;
  const highest = (FOLLOW_BAND[1] - 0.5) * width - riderX;
  return Math.min(highest, Math.max(lowest, neutral));
}
