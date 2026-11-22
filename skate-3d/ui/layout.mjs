// Screen layout (spec 10). Touch in portrait is the handheld layout: the field takes the top 55 %
// of the height, the buttons sit below it and never over it. Touch in landscape and desktop keep
// the full window; landscape touch buttons sit half transparent in the lower corners. The skate
// canvas takes the field (render/scene.mjs), the angel section keeps the full window.
// The hint that landscape plays better appears once per browser.
const FIELD_SHARE = 0.55;
export const LANDSCAPE_HINT_KEY = "jungle-ride:hint:landscape";
const HINT_SECONDS = 6;

export function layoutFor({ width, height, touch }) {
  const handheld = touch && height > width;
  const mode = handheld ? "handheld" : touch ? "touch" : "desk";
  const fieldHeight = handheld ? Math.round(height * FIELD_SHARE) : height;
  return Object.freeze({
    mode,
    field: Object.freeze({ width, height: fieldHeight }),
  });
}

const coarse = () =>
  globalThis.matchMedia?.("(pointer: coarse)").matches ?? false;

let current = layoutFor({ width: 1, height: 1, touch: false });

// Reads the window, writes body[data-layout] and --field-h for the style sheets.
export function applyLayout() {
  current = layoutFor({
    width: innerWidth,
    height: innerHeight,
    touch: coarse(),
  });
  document.body.dataset.layout = current.mode;
  document.documentElement.style.setProperty(
    "--field-h",
    `${current.field.height}px`,
  );
  return current;
}

export const playField = () => current.field;

// Height of the display band at the top (style/hud.css --hud-band, CSS px). The camera keeps the
// rider below it, so the figure never flies under the score (spec 10, phase 4).
// Room above the head for the key cue and the combo ring (ui/rider-tags.mjs).
export const RIDER_TAG_ROOM = 48;
// Height above the board (units) the tags and the texts above the head hang from.
export const RIDER_HEAD_HEIGHT = 4.6;

export function hudBand() {
  // A probe resolves env(safe-area-inset-top) inside the custom property.
  return document.getElementById("hud-band-probe")?.offsetHeight || 0;
}
export const layoutMode = () => current.mode;

// Narrow fields have no room behind the rider for rising trick names; they rise above the tags.
export const NARROW_FIELD = 480;
export const FLOAT_ROOM = 48;

// What the camera keeps free above the rider's head: the band, the rider tags and on narrow
// fields the rising trick names (spec 10: the display never covers the rider).
export const cameraReserve = () =>
  hudBand() +
  RIDER_TAG_ROOM +
  (current.field.width < NARROW_FIELD ? FLOAT_ROOM : 0);

const hint = { until: 0 };

// storage: localStorage or null; now: session.visualTime.
export function offerLandscapeHint(storage, now) {
  if (current.mode !== "handheld") return;
  try {
    if (storage?.getItem(LANDSCAPE_HINT_KEY)) return;
    storage?.setItem(LANDSCAPE_HINT_KEY, "1");
  } catch {
    // without storage the hint still shows once per page load
  }
  hint.until = now + HINT_SECONDS;
}

export function updateLandscapeHint(now, playing) {
  const element = document.getElementById("landscape-hint");
  if (!element) return;
  element.hidden = !playing || current.mode !== "handheld" || now >= hint.until;
}

// Start screen: where the rider stands, as a share of the canvas width. In short landscape the
// intro leaves a free column for him (#intro-rider-slot, style/menus.css); elsewhere he stands at
// 68 % as before. Read only while the intro shows.
export const INTRO_RIDER_SHARE = 0.68;
export function introRiderShare() {
  const slot = document.getElementById("intro-rider-slot");
  const canvas = document.getElementById("world");
  const box = slot?.getBoundingClientRect();
  const field = canvas?.getBoundingClientRect();
  if (!box?.width || !field?.width) return INTRO_RIDER_SHARE;
  return (box.left + box.width / 2 - field.left) / field.width;
}
